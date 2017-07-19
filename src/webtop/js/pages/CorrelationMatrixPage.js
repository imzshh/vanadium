/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import SamplesSettingCard from '../components/SamplesSettingCard';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import CorrelationScatterChart from '../components/CorrelationScatterChart';
import LoadingControl from 'LoadingControl';

import * as metricSetApi from '../apis/metricSetApi';
import * as correlationApi from '../apis/correlationApi';

import {
    Button,
    Card,
    Radio,
    Checkbox,
    message
} from 'antd';
const RadioGroup = Radio.Group;

class CorrelationMatrixPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            dimensionIds: [],
            data: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            isShowEmpty: true,
            chartType: 'line',
            metricSet: null,
            correlations: null,
            isLoading : false,
            isMetricSetLoading: false
        };
    }

    render(){
        const {lang, parts} = this.props;
        const {data, metricSet, dimensionIds, chartType, isShowEmpty, correlations, isLoading, isMetricSetLoading} = this.state;
        const {partId, regionId} = this.props.params;

        const model = parts && partId && parts.getById(partId);
        const disabled = chartType == 'scatter';
        const pointIds = dimensionIds || [];

        const cardTitleHtml = <div>
            <RadioGroup value={chartType} onChange={this.handleChartTypeChange.bind(this)}>
                <Radio key="line" value='line'>{lang.tendencyChart}</Radio>
                <Radio key="scatter" value='scatter'>{lang.scatter}</Radio>
            </RadioGroup>
            <div className="v-card-head-checkbox">
                <Checkbox checked={isShowEmpty} disabled={disabled} onChange={this.handleIsShowNullValueChange.bind(this)}>
                    {lang.isShowNullValue}</Checkbox>
            </div>
        </div>;

        const treeStyle = {
            minHeight: 'calc(100vh - 460px)',
            maxHeight: 'calc(100vh - 400px)',
            overflow:'auto'
        };
        const chartStyle = {
            height: 'calc(100vh - 610px)',
        };

        let chartHtml = undefined;
        if(chartType == 'scatter'){
            chartStyle.width = 'calc(100vh - 610px)';
            chartHtml = <CorrelationScatterChart style={chartStyle} data={metricSet} animation={false} dimensionIds={dimensionIds}/>;
        }
        else{
            chartHtml = <CorrelationTrendChart style={chartStyle} chartData={metricSet} animation={false} chartSet={{isShowEmpty}}/>;
        }
        
        const exportUrl =`/export/CorrelationMatrixExport`;
        const exportData = this.getExportData();
        const exportForm = <form className="excelExportForm" action={exportUrl} method="Post">
                            <input type="hidden" name="exportDataPost" value={exportData} />
                            <Button className="exportDataButton v-export-font-color" type="ghost" htmlType="submit" style={{border: "none",position:"relative",top:"-4px"}}>{lang.export}</Button>
                        </form>;

        return (
            <div>
                <div className='v-left-form' >
                    <SamplesSettingCard data={data} onChange={this.getSamplesSettingFormData.bind(this)}>
                    </SamplesSettingCard>
                    <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId}
                                              model={model} current={pointIds} partId={partId}
                                              onPointIdChange={this.getTrendDimensionIds.bind(this)}>
                        </FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={isLoading} disabled={isLoading} onClick={this.handleQueryCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                {
                    isLoading ? <div className="v-right-chart">
                        <LoadingControl isLoading={isLoading}/>
                    </div>
                        :
                    <div className='v-right-chart'>
                        <PointsCorrelationTable model={model} lang={lang} tableColumns={dimensionIds} correlations={correlations} metricSet={metricSet}
                                                pageSize={50} chartType={chartType} onChange={this.getScatterDimensionIds.bind(this)}/>
                        <div className="v-border-top">
                            {
                                isMetricSetLoading ? <div style={chartStyle}>
                                    <LoadingControl isLoading={isMetricSetLoading}/>
                                </div>
                                    :
                                <Card title={cardTitleHtml} extra={exportForm} >
                                    {chartHtml}
                                </Card>
                            }
                        </div>
                    </div>
                }
            </div>
        )
    }

    componentWillMount(){
        const {appState} = this.props;
        const isLite = webtop.isLiteApp(appState);
        if(isLite){
            this.context.router.push('/liteInfo');
        }else{
            let data = webtop.getLocalStorageItem('sampleSetting');
            if(data){
                data = webtop.jsonParse(data);
                this.setState({
                    data: data
                });
            }
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleIsShowNullValueChange(e){
        this.setState({
            isShowEmpty: e.target.checked
        });
    }

    handleChartTypeChange(e){
        this.setState({
            chartType: e.target.value,
            metricSet: null
        });
    }

    getSamplesSettingFormData(values){
        this.setState({
            data: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    getTrendDimensionIds(keys){
        this.setState({
            dimensionIds: keys
        });
    }

    getScatterDimensionIds(keys){
        this.setState({
            scatterDimensionIds: keys
        });
        const {data} = this.state;
        this.listMetricsRequest(keys,data);
    }

    handleQueryCorrelationMatrixData(){
        const {data,dimensionIds} = this.state;
        this.handleGetCorrelationMatrixData(data,dimensionIds);
    }

    handleGetCorrelationMatrixData(data,dimensionIds){
        if (this.state.isLoading) {
            return false;
        }
        const options = this.setCorrelationMatrixRequestParams(data,dimensionIds);
        options && this.setState({
            isLoading : true,
            metricSet: null
        },() => {
            this.correlationMatrixDataRequest(options);
        });
    }

    correlationMatrixDataRequest(options){
        correlationApi.getCorrelationMatrixData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    correlations: body.correlations,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false
                });
                this.props.setError(err);
            }
        });
    }

    setCorrelationMatrixRequestParams(data,dimensionIds){
        const {partId,regionId} = this.props.params;
        if(!data || !partId){
            return;
        }
        if(!dimensionIds || !dimensionIds.length){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        let pointIds = [],dimensionIdObj = {};
        dimensionIds.forEach(dimensionId => {
            if(typeof(dimensionId) == 'string'){
                let id = (dimensionId.split('_'))[1];
                let name = (dimensionId.split('_'))[0];
                if(name == 'dimension' && !dimensionIdObj['dimension'+ id]){
                    dimensionIdObj['dimension'+ id] = 1;
                    pointIds.push(parseInt(id,10));
                }
            }
        });
        return {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
            dimensionIds: pointIds,
            diligentMode : true,
            modelId: partId,
            regionId: regionId
        };
    }

    listMetricsRequest(pointIds,data){
        if(!pointIds && !data){
            return;
        }
        const options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
            dimensionIds: pointIds,
            diligentMode : true
        };
        this.setState({
            isMetricSetLoading: true
        },() => {
            metricSetApi.getMetricSet(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        metricSet: body.metricSet,
                        isMetricSetLoading: false
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({
                        metricSet: null,
                        isMetricSetLoading: false
                    });
                    this.props.setError(err);
                }
            });
        });
    }

    getExportData(){
        const {data,scatterDimensionIds,dimensionIds,chartType} = this.state;
        const {partId,regionId} = this.props.params;
        let pointIds = [],dimensionIdObj = {};
        if(dimensionIds){
            dimensionIds.forEach(dimensionId => {
                if(typeof(dimensionId) == 'string'){
                    let id = (dimensionId.split('_'))[1];
                    let name = (dimensionId.split('_'))[0];
                    if(name == 'dimension' && !dimensionIdObj['dimension'+ id]){
                        dimensionIdObj['dimension'+ id] = 1;
                        pointIds.push(parseInt(id,10));
                    }
                }
            });
        }
        if(chartType == 'scatter'){
            pointIds = scatterDimensionIds;
        }
        return JSON.stringify({
            "ModelId" : parseInt(partId,10),
            "Codes" : data.codes,
            "Limit" : data.limit,
            "TimeFrom" : data.timeFrom,
            "TimeTo" : data.timeTo,
            "dimensionIds" : pointIds,
            "regionId" : parseInt(regionId,10),
        });
    }
}

CorrelationMatrixPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CorrelationMatrixPage,
    stateProps: [
        'appState',
        'lang',
        'parts'
    ],
    actionProps: [
        'setError',
    ]
});