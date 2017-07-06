/**
 * Created by benyue.liu on 2017/6/7.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class SkeletonChart extends Component {

    constructor(props){
        super(props);
        this.state = {
            skeletonChartData: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render(){
        const {params,config,componentState,lang} = this.props;
        const {isLoading,skeletonChartData} = this.state;
        const {features,timeFrom,timeTo,limit,codes} = params || {};
        const chartClassName = isLoading || !skeletonChartData ? 'v-hide-div' : 'v-report-chart';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!features || !features.length){
            subTitle = lang.noPointSelect;
        }
        const {borderWidth,borderColor,borderType} = config || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div ref="skeletonChart" className='v-report-chart' style={borderStyle}></div>
        }
        return (
            <div className='v-report-chart' style={borderStyle}>
                <LoadingControl isLoading={isLoading} isOpacity={true}/>
                <DefaultContentPromptControl isShow={!skeletonChartData && !isLoading} title={lang.skeletonChart}
                                             isOpacity={true} subTitle={subTitle}/>
                <div ref="skeletonChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.skeletonChart);
        this.getSkeletonChartDataRequest();
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,config,isMoving} = this.props;
        const {skeletonChartData,isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        const isUpdateChart = skeletonChartData != nextState.skeletonChartData || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(config,nextProps.config);
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.skeletonChart);
        }
        if(isUpdateData){
            this.getSkeletonChartDataRequest();
        }
        let myChart = this.myChart;
        if(isUpdateChart){
            this.setSkeletonChart();
        }
        myChart && myChart.resize();
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    setSkeletonChart(){
        const {lang,params,config,componentState,isMoving} = this.props;
        const {skeletonChartData,isLoading} = this.state;
        if(isLoading){
            return false;
        }
        const chartSet = Object.assign({},params,config,{lang,componentState,isShowTooltip: !isMoving});
        const option = chartUtility.setSkeletonChartOption(skeletonChartData,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    getSkeletonChartDataRequest(){
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        skeletonChartData: body.metricSet,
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

    setRequestArgs(){
        const {features,timeFrom,timeTo,codes,limit} = this.props.params || {};
        let options = null;
        let dimensionIds = null;
        if(features && features.length){
            dimensionIds = [];
            features.forEach(feature => {
                if(feature.pointXId != null){
                    dimensionIds.push(parseInt(feature.pointXId,10));
                }
                if(feature.pointYId != null){
                    dimensionIds.push(parseInt(feature.pointYId,10));
                }
            });
        }
        if(dimensionIds && ((timeFrom && timeTo) || limit || codes)){
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionIds: dimensionIds,
                includeDimensionStatistic: true
            };
        }else{
            this.setState({
                skeletonChartData: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: SkeletonChart,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});