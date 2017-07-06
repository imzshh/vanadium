/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as histogramApi from  '../../apis/histogramApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import echarts, {line, bar} from 'echarts';

class HistogramChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            histogramData: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {componentState,lang,params,config} = this.props;
        const {isLoading,histogramData} = this.state;
        const {dimensionId,timeFrom,timeTo,limit,codes} = params || {};
        const chartClassName = isLoading || !histogramData ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!dimensionId){
            subTitle = lang.noPointSelect;
        }
        const {borderWidth,borderType,borderColor} = config || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div ref="histogramChart" className='v-report-chart v-background-color-white' style={borderStyle}/>;
        }
        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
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
        const {onLoaded,componentState,params,isMoving} = this.props;
        const {histogramData,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = histogramData != nextState.histogramData || isMoving != nextProps.isMoving;
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.histogramChart);
        }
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

    setHistogramChart() {
        const {lang,params,isMoving} = this.props;
        const {histogramData,isLoading} = this.state;
        if(isLoading){
            return null;
        }
        const chartSet = Object.assign({},params,{lang,isShowTooltip: !isMoving});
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
        const {dimensionId,timeFrom,timeTo,codes,limit} = this.props.params || {};
        let options = null;
        if (dimensionId && ((timeFrom && timeTo) || limit || codes)) {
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
    component: HistogramChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});