/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import ProductQualityTable from './ProductQualityTable';

class ProductQualityControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            metricSet: null,
            isDataLoaded: false
        };
    }

    render(){
        const {params,config,componentState,lang,dimensionIds} = this.props;
        const {isLoading,metricSet} = this.state;
        const {timeFrom,timeTo,limit,codes,partId,regionId} = params || {};
        const chartClassName = isLoading || !metricSet ? 'v-hide-div' : '';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit || codes)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId && !regionId && !dimensionIds){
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
            return <div className="v-report-chart" style={borderStyle}>
                <ProductQualityTable data={metricSet}/>
            </div>
        }
        return (
            <div className="v-report-chart" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!metricSet && !isLoading} title={lang.dimensionQualityDataGrid} subTitle={subTitle}/>
                <div className={chartClassName}>
                    <ProductQualityTable data={metricSet}/>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getProductQualityReportData();
    }

    componentDidUpdate(nextProps,nextState) {
        const {onLoaded,componentState,params,dimensionIds} = this.props;
        const {isDataLoaded} = this.state;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params) || !this.isEqualDimensionIds(dimensionIds,nextProps.dimensionIds);
        if(isUpdateData){
            this.getProductQualityReportData();
        }
        if(isDataLoaded && componentState == "export"){
            onLoaded && onLoaded();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    isEqualDimensionIds(dimensionIds,nextDimensionIds){
        let isEqual = true;
        if(!dimensionIds && !nextDimensionIds){
            return isEqual;
        }
        if(objectUtility.isArray(dimensionIds) && objectUtility.isArray(nextDimensionIds)){
            if(dimensionIds.length == nextDimensionIds.length){
                dimensionIds.forEach(id => {
                    if(nextDimensionIds.indexOf(id) == -1){
                        isEqual = false;
                    }
                });
            }else {
                isEqual = false;
            }
        }else{
            isEqual = dimensionIds == nextDimensionIds;
        }
        return isEqual;
    }

    getProductQualityReportData() {
        const options = this.setRequestArgs();
        if(!options){
            return null;
        }
        this.setState({
            isLoading : true,
            isDataLoaded: false
        },() => {
            metricSetApi.getMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        metricSet: body.metricSet,
                        isLoading : false,
                        isDataLoaded: true
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.props.setError(err);
                    this.setState({
                        isLoading : false,
                        isDataLoaded: true
                    });
                }
            });
        });
    }

    setRequestArgs() {
        const {dimensionIds} = this.props;
        const {partId,regionId,timeFrom,timeTo,codes,limit} = this.props.params || {};
        let options = null;
        if ((partId || regionId || (dimensionIds && dimensionIds.length)) && ((timeFrom && timeTo) || limit || codes)) {
            options = {
                includeDimensionStatistic: true,
                modelId: partId,
                regionId: regionId,
                dimensionIds: dimensionIds,
                timeFrom: timeFrom,
                timeTo: timeTo,
                limit: limit,
                codes: codes
            };
        }else{
            this.setState({
                metricSet: null,
                isDataLoaded: true
            });
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: ProductQualityControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});