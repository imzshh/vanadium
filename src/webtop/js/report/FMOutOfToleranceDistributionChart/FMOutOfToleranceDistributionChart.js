/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import echarts, {line, bar} from 'echarts';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from 'LoadingControl';
import FMOutOfToleranceDistributionBox from './FMOutOfToleranceDistributionBox';
import * as modelApi from '../../apis/modelApi';

class FMOutOfToleranceDistributionChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            dimensionsInPart: null,
            isLoading: false,
            isDataLoaded: false
        };
    }

    render() {
        const {params,chartConfig,componentState,lang,dataSource} = this.props;
        const {isLoading,dimensionsInPart} = this.state;
        const {partId,DataSourceName} = params || {};
        const chartData = DataSourceName ? dataSource : dimensionsInPart;
        const contentClassName = isLoading || !chartData ? 'v-hide-div' : '';
        let subTitle = '';
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        const {outOfToleranceGroups} = this.getCurrentPartData(dimensionsInPart);
        const {borderWidth,borderType,borderColor} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }
        if(componentState == 'export'){
            return <div className='v-relative-wrapper v-background-color-white' style={borderStyle}>
                <div className="v-distribution-chart">
                    <div ref="distributionChart" className='v-report-chart'/>
                </div>
                <div className="v-distribution-chart-box">
                    <FMOutOfToleranceDistributionBox data={outOfToleranceGroups}/>
                </div>
            </div>
        }
        return (
            <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!chartData && !isLoading} title={lang.FMOutOfToleranceDistributionChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-distribution-chart">
                        <div ref="distributionChart" className='v-report-chart'/>
                    </div>
                    <div className="v-distribution-chart-box">
                        <FMOutOfToleranceDistributionBox data={outOfToleranceGroups}/>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.myChart = echarts.init(this.refs.distributionChart);
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName){
            this.initChartDataSourceSetting();
        }
        this.getDistributionChartData();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {params,dataStatus} = nextProps;
        const {DataSourceName} = params || {};
        if(DataSourceName && dataStatus != this.props.dataStatus && dataStatus != 100){
            this.setState({
                isLoading: false,
            });
        }
    }

    componentDidUpdate(nextProps,nextState) {
        let myChart = this.myChart;
        const {onDataLoaded,componentState,params,chartConfig,dataSource,dataStatus,isMoving} = this.props;
        const {isDataLoaded,dimensionsInPart} = this.state;
        const {DataSourceName} = params || {};
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        let isUpdateChart = dimensionsInPart != nextState.dimensionsInPart || isMoving != nextProps.isMoving ||
            !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        let isPageLoaded = isDataLoaded;
        if(DataSourceName){
            isUpdateData = false;
            isPageLoaded = dataStatus != nextProps.dataStatus && dataStatus != 100;
            isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
        }
        if(isMoving != nextProps.isMoving){
            this.myChart = echarts.init(this.refs.distributionChart);
        }
        if(isUpdateData){
            this.getDistributionChartData();
        }
        if(isUpdateChart){
            this.deviationOfDimensions = this.parseDataSources();
            this.setDistributionChart();
        }
        myChart && myChart.resize();
        if(isPageLoaded && componentState == "export"){
            onDataLoaded && onDataLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    parseDataSources(){
        const {dataSource} = this.props;
        const {dimensions} = dataSource || {};
        const dimensionsJson = {};
        let cycleId = null;
        dimensions && dimensions.forEach(dimension => {
            const lastMetric = dimension.metrics && dimension.metrics[0];
            lastMetric && cycleId != null && (cycleId = lastMetric.cycleId);
            dimensionsJson['dimension_'+dimension.id] = lastMetric && lastMetric.deviation;
        });
        return dimensionsJson;
    }

    getCurrentPartData(dimensionsInPart){
        const {regionId} = this.props.params || {};
        const greenDimensionsOfFM = [];
        const yellowDimensionsOfFM = [];
        const redDimensionsOfFM = [];
        const outOfToleranceOneGroup = [];
        const outOfToleranceTwoGroup = [];
        const outOfToleranceThreeGroup = [];
        const outOfToleranceFourGroup = [];
        const outOfToleranceFiveGroup = [];
        const deviationOfDimensions = this.deviationOfDimensions || {};
        if(dimensionsInPart && regionId){
            const {regions,dimensions} = dimensionsInPart;
            let dimensionIdsInRegion = [];
            regions && regions.forEach(region => {
                if(region.id == regionId){
                    dimensionIdsInRegion = region.dimensionIds || [];
                }
            });
            dimensions && dimensions.forEach(dimension => {
                const dimensionId = dimension.id;
                const deviation = deviationOfDimensions["dimension_"+dimensionId];
                if(dimensionIdsInRegion.indexOf(dimensionId) > -1){
                    if(deviation == null){
                        greenDimensionsOfFM.push(0);
                        return;
                    }
                    const tolerances = dimension.tolerances;
                    const description = dimension.description;
                    const code = dimension.code;
                    const toleranceJson = {};
                    let specLower = null;
                    let specUpper = null;
                    let trendLower = null;
                    let trendUpper = null;
                    tolerances && tolerances.forEach(tolerance => {
                        toleranceJson[tolerance.code] = tolerance.value;
                        if(tolerance.code == 'SpecLower'){
                            specLower = tolerance.value;
                        }else if(tolerance.code == 'SpecUpper'){
                            specUpper = tolerance.value;
                        }else if(tolerance.code == 'TrendLower'){
                            trendLower = tolerance.value;
                        }else if(tolerance.code == 'TrendUpper'){
                            trendUpper = tolerance.value;
                        }
                    });
                    const isTrendToleranceSet = chartUtility.isTrendToleranceSet(toleranceJson);
                    const isSpecToleranceSet = chartUtility.isSpecToleranceSet(toleranceJson);
                    if(isTrendToleranceSet && isSpecToleranceSet){
                        if(trendLower <= deviation && deviation <= trendUpper){
                            greenDimensionsOfFM.push(0);
                        }else if((trendUpper < deviation && deviation <= specUpper) || (specLower <= deviation && deviation < trendLower)){
                            yellowDimensionsOfFM.push(0);
                        }else if(deviation < specLower || specUpper < deviation){
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if(isTrendToleranceSet && !isSpecToleranceSet){
                        if(trendLower <= deviation && deviation <= trendUpper){
                            greenDimensionsOfFM.push(0);
                        }else if(trendUpper < deviation || deviation < trendLower){
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if(!isTrendToleranceSet && isSpecToleranceSet){
                        if(specLower <= deviation && deviation <= specUpper){
                            greenDimensionsOfFM.push(0);
                        }else if(specUpper < deviation || deviation < specLower){
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if(!isTrendToleranceSet && !isSpecToleranceSet){
                        greenDimensionsOfFM.push(0);
                    }
                    if(specUpper != null && specUpper < deviation){
                        const diffValue = deviation - specUpper;
                        if(0 < diffValue && diffValue <= 0.5){
                            outOfToleranceOneGroup.push({
                                value: diffValue,
                                code: code,
                                description: description
                            });
                        }else if(0.5 < diffValue && diffValue <= 1){
                            outOfToleranceTwoGroup.push({
                                value: diffValue,
                                code: code,
                                description: description
                            });
                        }else if(1 < diffValue && diffValue <= 1.5){
                            outOfToleranceThreeGroup.push({
                                value: diffValue,
                                code: code,
                                description: description
                            });
                        }else if(1.5 < diffValue && diffValue <= 2){
                            outOfToleranceFourGroup.push({
                                value: diffValue,
                                code: code,
                                description: description
                            });
                        }else if(2 < diffValue){
                            outOfToleranceFiveGroup.push({
                                value: diffValue,
                                code: code,
                                description: description
                            });
                        }
                    }else{
                        if(specLower != null && specLower > deviation){
                            const diffValue = specLower - deviation;
                            if(0 < diffValue && diffValue <= 0.5){
                                outOfToleranceOneGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description
                                });
                            }else if(0.5 < diffValue && diffValue <= 1){
                                outOfToleranceTwoGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description
                                });
                            }else if(1 < diffValue && diffValue <= 1.5){
                                outOfToleranceThreeGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description
                                });
                            }else if(1.5 < diffValue && diffValue <= 2){
                                outOfToleranceFourGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description
                                });
                            }else if(2 < diffValue){
                                outOfToleranceFiveGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description
                                });
                            }
                        }
                    }
                }
            });
        }
        const totalOutOfTolerances = {
            green: greenDimensionsOfFM,
            yellow: yellowDimensionsOfFM,
            red: redDimensionsOfFM,
        };
        const outOfToleranceGroups =  [{
            name: '0-0.5mm',
            data: outOfToleranceOneGroup
        },{
            name: '0.5-1.0mm',
            data: outOfToleranceTwoGroup
        },{
            name: '1.0-1.5mm',
            data: outOfToleranceThreeGroup
        },{
            name: '1.5-2.0mm',
            data: outOfToleranceFourGroup
        },{
            name: '>2.0mm',
            data: outOfToleranceFiveGroup
        }];
        return {totalOutOfTolerances,outOfToleranceGroups};
    }

    initChartDataSourceSetting(){
        const {componentState,onDataLoaded,dataStatus} = this.props;
        const {DataSourceName} = this.props.params || {};
        if(DataSourceName && dataStatus != null){
            if(dataStatus == 100){
                this.setState({
                    isLoading: true
                });
            }else{
                this.deviationOfDimensions = this.parseDataSources();
                this.setDistributionChart();
                if(componentState == "export"){
                    onDataLoaded && onDataLoaded();
                }
            }
        }
    }

    setDistributionChart() {
        const {lang,params,chartConfig,isMoving} = this.props;
        const {dimensionsInPart} = this.state;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = this.getCurrentPartData(dimensionsInPart);
        const option = chartUtility.setDistributionChart(chartData,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.distributionChart);
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getDistributionChartData() {
        const {setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading: true,
            isDataLoaded: false
        },() => {
            modelApi.getModelDetail(options).then(({response,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        dimensionsInPart: body.model,
                        isDataLoaded: true,
                        isLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        isDataLoaded: true,
                        isLoading: false
                    });
                    setError(err);
                }
            });
        });
    }

    setRequestArgs() {
        const {partId} = this.props.params || {};
        let options = null;
        if (partId) {
            options = {
                modelId: partId
            };
        }else{
            this.setState({
                dimensionsInPart: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionChart,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});