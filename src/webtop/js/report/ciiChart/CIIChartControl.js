/**
 * Created by benyue.liu on 2017/4/26.
 */
import React, {Component, PropTypes} from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as ciiApi from '../../apis/ciiApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class CIIChartControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            ciiStatistics: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {component,zIndex,componentState,lang} = this.props;
        const {isLoading,ciiStatistics} = this.state;
        const {top,left,width,height,partId,timeFrom,timeTo} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {
            position: 'absolute',
            top: top,
            left: left,
            width: width,
            height: height
        };
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !ciiStatistics ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!(timeFrom && timeTo)){
            subTitle = lang.noTimeIntervalIsSet;
        }
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="ciiChart" className='v-report-chart'/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle} onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!ciiStatistics && !isLoading} title={lang.ciiReport} subTitle={subTitle}/>
                <div ref="ciiChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.ciiChart = echarts.init(this.refs.ciiChart);
        this.getCIIChartData();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const ciiChart = this.ciiChart;
        const {ciiStatistics,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = ciiStatistics != nextState.ciiStatistics;
        if(isUpdateData){
            this.getCIIChartData();
        }
        if(isUpdateChart){
            this.setCIIChart();
        }
        ciiChart && ciiChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent(){
        const {onSet,index,component} = this.props;
        onSet && onSet(component,index);
    }

    setCIIChart(){
        const {lang} = this.props;
        const {ciiStatistics,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setCIIChart(ciiStatistics,chartSet);
        const ciiChart = this.ciiChart;
        ciiChart && ciiChart.setOption(option);
    }

    getCIIChartData(){
        const options = this.setRequestAgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            ciiApi.getCiiReport(options).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        ciiStatistics: body.statistics,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestAgs(){
        let {partId,timeFrom,timeTo,statisticPeriodType} = objectUtility.integratedReportComponentData(this.props);
        if(statisticPeriodType){
            statisticPeriodType = parseInt(statisticPeriodType,10);
        }
        let options = null;
        if(partId && timeFrom && timeTo){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                statisticPeriodType: statisticPeriodType,
                modelId: partId
            };
        }else{
            this.setState({
                ciiStatistics: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: CIIChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});
