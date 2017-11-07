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
import { Input } from 'antd';

import * as modelApi from '../../apis/modelApi';

class FMOutOfToleranceDistributionChart extends Component {

    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            sampleCode: ''
        };
    }

    render() {
        const {params,chartConfig,componentState,lang,dataSource,dimensionsInPart,title} = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const {isLoading,sampleCode} = this.state;
        const {partId} = params || {};

        const contentClassName = isLoading || !dataSource || !dimensionsInPart ? 'v-hide-div' : '';
        const isShowPrompt = (!dataSource || !dimensionsInPart) && !isLoading;

        let subTitle = '';
        if(!partId){
            subTitle = lang.noSelectedPart;
        }
        if(!dataSource){
            subTitle = lang.noSelectedDataSource;
        }

        const {borderWidth,borderType,borderColor} = chartConfig || {};
        let borderStyle = null;
        if(borderWidth && borderColor){
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`
            }
        }

        const {outOfToleranceGroups} = this.getCurrentPartData();

        if(componentState == 'export'){
            return <div className='v-relative-wrapper v-background-color-white' style={borderStyle}>
                <div className="v-distribution-header">
                    <Input type="textarea" value={title} className="v-table-textarea v-text-input" autosize={{ minRows: 1,maxRows: 3 }}/>
                    {
                        sampleCode && <div className="v-sample-info">Sample: {sampleCode}</div>
                    }
                    <div className="v-shade-container"></div>
                </div>
                <div className="v-distribution-body">
                    <div className="v-distribution-chart">
                        <div ref="distributionChart" className='v-report-chart'/>
                    </div>
                    <div className="v-distribution-chart-box">
                        <FMOutOfToleranceDistributionBox data={outOfToleranceGroups}/>
                    </div>
                </div>
            </div>
        }

        return (
            <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={isShowPrompt} title={lang.FMOutOfToleranceDistributionChart} subTitle={subTitle}/>
                <div className={contentClassName}>
                    <div className="v-distribution-header">
                        <Input type="textarea" value={title} className="v-table-textarea v-text-input" autosize={{ minRows: 1,maxRows: 3 }}
                                            onFocus={this.handleInputFocus.bind(this)}
                                            onBlur={this.handleInputBlur.bind(this)}
                                            onChange={this.handleTitleChange.bind(this)}/>
                        {
                            componentState == 'view' && <div className="v-shade-container"></div>
                        }
                        { 
                            sampleCode && <div className="v-sample-info">Sample: {sampleCode}</div>
                        }
                    </div>
                    <div className="v-distribution-body">
                        <div className="v-distribution-chart">
                            <div ref="distributionChart" className='v-report-chart'/>
                        </div>
                        <div className="v-distribution-chart-box">
                            <FMOutOfToleranceDistributionBox data={outOfToleranceGroups}/>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus} = this.props;
        if(componentState != "archived"){
            this.myChart = echarts.init(this.refs.distributionChart);
        }
        
        if(dataStatus != null && dataStatus != 100){

            if(componentState != 'archived'){
                this.setDistributionChart();
            }
            
            if(componentState == "export" || componentState == "archived"){
                onLoaded && onLoaded();
            }
            return;
        }
        this.getDistributionChartData();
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

    componentDidUpdate(nextProps,nextState) {
        const {onLoaded,componentState,params,chartConfig,dataSource,dataStatus,isMoving,dimensionsInPart} = this.props;
        let isUpdateData = !objectUtility.isEqualObj(params,nextProps.params);
        if(isUpdateData){
            this.getDistributionChartData();
        }

        if(componentState != "archived"){
            let isUpdateChart = dimensionsInPart != nextProps.dimensionsInPart || dataSource != nextProps.dataSource ||
                !objectUtility.isEqualObj(chartConfig,nextProps.chartConfig);
            if(isUpdateChart){
                this.setDistributionChart();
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

    handleInputFocus(e){
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleInputBlur(e){
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTitleChange(e){
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        const { onChange } = this.props;
        onChange && onChange(value);
    }

    parseDataSources(){
        const {dataSource} = this.props;
        const {dimensions,cycles} = dataSource || {};
        const dimensionsJson = {};
        const cycleMap = {};
        cycles && cycles.forEach(cycle => {
            cycleMap[cycle.id] = Object.assign({},cycle);
        });

        let cycleId = null;
        let cycleCode = '';
        dimensions && dimensions.forEach(dimension => {
            const len = dimension.metrics && dimension.metrics.length;
            const lastMetric = len && dimension.metrics && dimension.metrics[len - 1];
            if(lastMetric && !cycleId){
                cycleId = lastMetric.cycleId;
                cycleCode = cycleMap[cycleId] && cycleMap[cycleId].code;
            }
            dimensionsJson['dimension_'+dimension.id] = lastMetric && lastMetric.deviation;
        });
        this.setState({
            sampleCode: cycleCode
        });
        return dimensionsJson;
    }

    getCurrentPartData(){
        const {dimensionsInPart} = this.props;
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
        let sampleCode = '';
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
        return {totalOutOfTolerances,outOfToleranceGroups,sampleCode};
    }

    setDistributionChart() {
        this.deviationOfDimensions = this.parseDataSources();
        const {lang,params,chartConfig,isMoving} = this.props;
        const chartSet = Object.assign({},params,chartConfig,{lang,isShowTooltip: !isMoving});
        const chartData = this.getCurrentPartData();
        const option = chartUtility.setDistributionChart(chartData,chartSet);
        let myChart = this.myChart = echarts.init(this.refs.distributionChart);
        if (myChart) {
            myChart.setOption(option);
        }
    }

    getDistributionChartData() {
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        modelApi.getModelDetail(options).then(({response,body}) => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(body.model,200);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                onDataRequest && onDataRequest(null,400);
                setError(err);
            }
        });
    }

    setRequestArgs() {
        const {partId} = this.props.params || {};
        let options = null;
        if (partId) {
            options = {
                modelId: partId
            };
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