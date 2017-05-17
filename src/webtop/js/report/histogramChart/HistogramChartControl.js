/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as histogramApi from  '../../apis/histogramApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import echarts, {line, bar} from 'echarts';

class HistogramChartControl extends Component {

    constructor(props) {
        super(props);
        this.state = {
            histogramData: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {component,zIndex,componentState,lang} = this.props;
        const {isLoading,histogramData} = this.state;
        const {top,left,width,height,dimensionId,timeFrom,timeTo,limit} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !histogramData ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <div ref="histogramChart" className='v-report-chart'/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!histogramData && !isLoading} title={lang.histogramChart} subTitle={subTitle}/>
                <div ref="histogramChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.histogramChart);
        this.getHistogramData();
    }

    componentDidUpdate(nextProps,nextState) {
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {histogramData,isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
        const isUpdateChart = histogramData != nextState.histogramData;
        if(isUpdateData){
            this.getHistogramData();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setHistogramChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
    }

    setHistogramChart() {
        const {lang} = this.props;
        const {histogramData,isLoading} = this.state;
        if(isLoading){
            return null;
        }
        const componentValues = objectUtility.integratedReportComponentData(this.props);
        const chartSet = componentValues ? Object.assign({},componentValues,{lang}) : {lang};
        const option = chartUtility.setHistogramChart(histogramData,chartSet);
        let myChart = this.myChart;
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getHistogramData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            histogramApi.getHistogramData(options).then(({response, body}) => {
                if (this.isMountedFlag) {
                    this.setState({
                        histogramData: body.histogram,
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                    this.setState({
                        isLoading: false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {dimensionId,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
        let options = null;
        if (dimensionId && ((timeFrom && timeTo) || limit)) {
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionId: parseInt(dimensionId, 10),
            };
        }else{
            this.setState({
                histogramData: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChartControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});