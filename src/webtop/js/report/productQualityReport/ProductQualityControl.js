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
            isLoading: false
        };
    }

    render(){
        const {params,config,componentState,lang,dimensionIds,dataSource,title} = this.props;

        if(componentState == 'archived'){
            return null;
        }

        const {isLoading} = this.state;
        const {timeFrom,timeTo,limit,codes,partId,regionId} = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : '';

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
                <ProductQualityTable data={dataSource} title={title} componentState={componentState}/>
            </div>
        }

        return (
            <div className="v-report-chart" style={borderStyle}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.dimensionQualityDataGrid} subTitle={subTitle}/>
                <div className={chartClassName}>
                    <ProductQualityTable data={dataSource} title={title} componentState={componentState} onChange={this.handleTableTitleChange.bind(this)}
                                    onFocus={this.handleComponentFocus.bind(this)} onBlur={this.handleComponentBlur.bind(this)}/>
                </div>
            </div>
        )
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const {onLoaded,componentState,dataStatus} = this.props;
        if(dataStatus != null && dataStatus != 100){
            if(componentState == "export" || componentState == 'archived'){
                onLoaded && onLoaded();
            }
            return;
        }
        this.getProductQualityReportData();
    }

    componentWillReceiveProps(nextProps,nextState){
        const {dataStatus,componentState} = nextProps;
        if(componentState != 'archived' && dataStatus != this.props.dataStatus){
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
        const {onLoaded,componentState,params,dimensionIds,dataStatus} = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params,nextProps.params) || !this.isEqualDimensionIds(dimensionIds,nextProps.dimensionIds);
        if(isUpdateData){
            this.getProductQualityReportData();
        }
        if(componentState == "export" || componentState == 'archived'){
            if(dataStatus != nextProps.dataStatus && dataStatus != 100){
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleComponentFocus(e){
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleComponentBlur(e){
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTableTitleChange(value){
        const { onChange } = this.props;
        onChange && onChange(value);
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
        const {onDataRequest,setError} = this.props;
        const options = this.setRequestArgs();
        if(!options){
            onDataRequest && onDataRequest(null,600);
            return null;
        }
        onDataRequest && onDataRequest(null,100);
        metricSetApi.getMetricSet(options).then(({request,body}) => {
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