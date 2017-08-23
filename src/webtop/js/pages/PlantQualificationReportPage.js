import React, {Component} from 'react';
import PropTypes from 'prop-types';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';


import LoadingControl from 'LoadingControl';

import * as plantApi from '../apis/plantApi';

class PlantQualificationReportPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            plantQualificationReport: null,
            isLoading: false
        };
    }

    render(){
        const { lang } = this.props;
        const { isLoading } = this.state;

        return (
            <div className="v-overflow-hidden">
                <div className="v-single-archive-page-content">
                    <LoadingControl isLoading={isLoading}/>
                    <div ref="passRateReport" style={isLoading ? null : {width: 862,height: 610,margin: '0 auto',backgroundColor: '#ffffff'}}>

                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedReport = true;
        const { projects, listPartsRequest } = this.props;
        if(!projects || !projects.count()){
            listPartsRequest();
        }
        this.getReports();
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdateChart = nextProps.projects != this.props.projects ||
                nextProps.params.plantId != this.props.params.plantId ||
                nextState.plantQualificationReport != this.state.plantQualificationReport;
        if(isUpdateChart){
            this.setPlantQualificationReport();
        }
    }

    componentWillUnmount(){
        this.isMountedReport = false;
    }


    setPlantQualificationReport(){
        const $report = echarts.init(this.refs.passRateReport);
        const { projects } = this.props;
        const { plantId } = this.props.params;
        const { plantQualificationReport } = this.state;
        let title = "",
            xAxis = [],
            yAxisGreen = [],
            yAxisYellow = [],
            yAxisRed = [];
        if(plantId && plantQualificationReport){
            const { id, name, modelStatistics } = plantQualificationReport.find(item => item.id == plantId) || {};
            title = name;
            modelStatistics && modelStatistics.forEach(model => {
                const { inTrendCount, inSpecCount, measuredCount, target } = model;
                const { projectId } = target || {};
                const project = projects && projects.find(item => item.get('id') == projectId);
                xAxis.push(project ? project.get('name') : '');
                if(measuredCount){
                    yAxisGreen.push(( inTrendCount / measuredCount ).toFixed(2) * 100);
                    yAxisYellow.push(( (inSpecCount - inTrendCount) / measuredCount ).toFixed(2) * 100);
                    yAxisRed.push(( (measuredCount - inSpecCount) / measuredCount ).toFixed(2) * 100);
                }else{
                    yAxisGreen.push(0.00);
                    yAxisYellow.push(0.00);
                    yAxisRed.push(0.00);
                }
            });
        }
        const option = {
            animation: false,
            title: {
                text: title,
                top: 10,
                left: 50
            },
            tooltip: {
                trigger: 'axis',
                formatter: (params) => {
                    let tooltipHtml = "";
                    params && params.forEach((param,index) => {
                        let { seriesType, seriesName, value, color, name } = param || {};
                        const spanStyle = `display:inline-block;width:10px;height:10px;border-radius:5px;background-color:${color}`
                        if(seriesType != "line"){
                            value = value == "NaN" ? "0.00" : value;
                            value = `${value}%`;
                            if(!tooltipHtml){
                                tooltipHtml = `${name}<br/> <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`
                            }else{
                                tooltipHtml = `${tooltipHtml} <span style=${spanStyle}></span> ${seriesName}: ${value} <br/>`
                            }
                        }
                    });
                    return tooltipHtml;
                }
            },
            legend: {
                data: ['≤Trend','Trend~Spec','>Spec'],
                orient: 'horizontal',
                top: 10,
                left: 'center',
                selectedMode: false,
            },
            grid: {
                top: 50,
                left: 50,
                right: 0,
                bottom: 40,
            },
            xAxis: {
                type: 'category',
                data: xAxis,
            },
            yAxis: {
                type: 'value',
                min: 0,
                max: 100,
                axisLabel: {
                    formatter: '{value}%'
                }
            },
            series: [{
                name: '≤Trend',
                type: 'bar',
                stack: 'report',
                data: yAxisGreen,
                label: {
                    normal: {
                        show: yAxisGreen.length < 14,
                        formatter: `{c}%`
                    }
                },
                itemStyle: {
                    normal: {
                        color: webtopUtility.getGreenColor(),
                    }
                }
            },{
                name: 'Trend~Spec',
                type: 'bar',
                stack: 'report',
                data: yAxisYellow,
                label: {
                    normal: {
                        show: yAxisYellow.length < 14,
                        formatter: `{c}%`
                    }
                },
                itemStyle: {
                    normal: {
                        color: webtopUtility.getYellowColor(),
                    }
                }
            },{
                name: '>Spec',
                type: 'bar',
                stack: 'report',
                data: yAxisRed,
                label: {
                    normal: {
                        show: yAxisRed.length < 14,
                        formatter: `{c}%`
                    }
                },
                itemStyle: {
                    normal: {
                        color: webtopUtility.getRedColor(),
                    }
                }
            }]
        };
        $report && $report.setOption(option);
    }

    getReports(){
        const { isLoading } = this.state;
        if(isLoading){
            return;
        }
        this.setState({
            isLoading: true
        },() => {
            plantApi.listPlantQualificationReport().then(({response,body}) => {
                if(this.isMountedReport){
                    this.setState({
                        plantQualificationReport: body.plantStatistics,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedReport){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }
}

PlantQualificationReportPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PlantQualificationReportPage,
    stateProps: [
        'lang',
        'projects'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});