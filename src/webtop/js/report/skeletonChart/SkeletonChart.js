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
            isLoading: false
        };
    }

    render(){
        const {params,config,features,componentState,lang,dataSource} = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const {isLoading} = this.state;
        const {timeFrom,timeTo,limit,codes} = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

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
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.skeletonChart}
                                             isOpacity={true} subTitle={subTitle}/>
                <div ref="skeletonChart" className={chartClassName}/>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus} = this.props;

        if(componentState != 'archived'){
            this.myChart = echarts.init(this.refs.skeletonChart);
        }
        
        if(dataStatus != null && dataStatus != 100){

            if(componentState != 'archived'){
                this.setSkeletonChart();
            }
            
            if(componentState == "export" || componentState == "archived"){
                onLoaded && onLoaded();
            }
            return;
        }
        this.getSkeletonChartDataRequest();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus,componentState} = nextProps;
        if(componentState != "archived" && dataStatus != this.props.dataStatus){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.setState({
                    isLoading: false
                });
            }
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {onLoaded,componentState,params,config,isMoving,dataSource,dataStatus,features} = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params) || !this.isEqualFeatures(features,nextProps.features);
        
        if(isUpdateData){
            this.getSkeletonChartDataRequest();
        }

        if(componentState != 'archived'){
            const isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(config,nextProps.config);
            if(isMoving != nextProps.isMoving){
                this.myChart = echarts.init(this.refs.skeletonChart);
            }
            if(isUpdateChart){
                this.setSkeletonChart();
            }
            this.myChart && this.myChart.resize();
        }
        
        if(componentState == "export" || componentState == "archived"){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    isEqualFeatures(features,nextFeatures){
        let isEqual = true;
        if(!features && !nextFeatures){
            return isEqual;
        }
        if(objectUtility.isArray(features) && objectUtility.isArray(nextFeatures)){
            if(features.length == nextFeatures.length){
                features.forEach(feature => {
                    const index = nextFeatures.findIndex(nextFeature => objectUtility.isEqualObj(feature,nextFeature));
                    if(index == -1){
                        isEqual = false;
                    }
                });
            }else {
                isEqual = false;
            }
        }else{
            isEqual = features == nextFeatures;
        }
        return isEqual;
    }

    setSkeletonChart(){
        const {lang,params,config,componentState,isMoving,dataSource,features} = this.props;
        const chartSet = Object.assign({},params,config,{lang,componentState,features,isShowTooltip: !isMoving});
        const option = chartUtility.setSkeletonChartOption(dataSource,chartSet);
        let myChart = this.myChart;
        if(myChart){
            myChart.setOption(option);
        }
    }

    getSkeletonChartDataRequest(){
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.metricSet,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
        });
    }

    setRequestArgs(){
        const {features} = this.props;
        const {timeFrom,timeTo,codes,limit} = this.props.params || {};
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