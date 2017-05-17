/**
 * Created by benyue.liu on 2017/5/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';
import ProductQualityTable from './ProductQualityTable';
import {Table} from 'antd';

class ProductQualityReportControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            isLoading: false,
            metricSet: null,
            isDataLoaded: false
        };
    }

    render(){
        const {component, zIndex,componentState,lang} = this.props;
        const {isLoading,metricSet} = this.state;
        const {top,left,width,height,timeFrom,timeTo,limit,partId,regionId,dimensionIds} = objectUtility.integratedReportComponentData(this.props);
        let defaultStyle = {position: 'absolute',top,left,width,height,overflow: 'hidden'};
        if (zIndex) {
            defaultStyle = Object.assign(defaultStyle, {zIndex: zIndex});
        }
        const className = componentState == 'view' ? 'v-view-report-component' : 'v-report-component v-cursor-move';
        const chartClassName = isLoading || !metricSet ? 'v-hide-div' : '';
        let subTitle = '';
        if(!((timeFrom && timeTo) || limit)){
            subTitle = lang.noSelectedSamples;
        }
        if(!partId && !regionId && !dimensionIds){
            subTitle = lang.noPointSelect;
        }
        if(componentState == 'export'){
            return <div className='v-view-report-component' style={defaultStyle}>
                <ProductQualityTable data={metricSet}/>
            </div>
        }
        return (
            <div className={className} style={defaultStyle}
                 onMouseDown={this.handleSelectCurrentComponent.bind(this)}>
                <LoadingControl isLoading={isLoading}/>
                <DefaultContentPromptControl isShow={!metricSet && !isLoading} title={lang.productQualityReport} subTitle={subTitle}/>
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
        const {onLoaded,componentState,reportAttributes,pageAttributes,component} = this.props;
        const {isDataLoaded} = this.state;
        const isUpdateData = component != nextProps.component ||
            (reportAttributes != nextProps.reportAttributes && objectUtility.isExistRelativeAttribute(component,'reportAttribute')) ||
            (pageAttributes != nextProps.pageAttributes && objectUtility.isExistRelativeAttribute(component,'pageAttribute'));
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

    handleSelectCurrentComponent() {
        const {onSet,component,index} = this.props;
        onSet && onSet(component,index);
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
        const {partId,regionId,dimensionIds,timeFrom,timeTo,codes,limit} = objectUtility.integratedReportComponentData(this.props);
        let options = null;
        if ((partId || regionId || (dimensionIds && dimensionIds.length)) && ((timeFrom && timeTo) || limit)) {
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
    component: ProductQualityReportControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});