/**
 * Created by Administrator on 2016-7-6.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card,Radio,Checkbox,Input,Spin,message} from 'antd';

const RadioGroup = Radio.Group;

import SamplesSettingCard from '../components/SamplesSettingCard';
import CorrelationMatrixChart from '../components/CorrelationMatrixChart';
import PointsCorrelationTable from '../components/PointsCorrelationTable';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import CorrelationTrendChart from '../components/CorrelationTrendChart';
import CorrelationScatterChart from '../components/CorrelationScatterChart';

import * as metricSetApi from '../apis/metricSetApi';
import * as correlationApi from '../apis/correlationApi';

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
            isLoading : false
        };
    }

    render(){

        const {lang} = this.props;
        const {data,metricSet,dimensionIds,chartType,isShowEmpty,correlations} = this.state;
        const {partId,regionId} = this.props.params;
        let model = this.getModel(),disabled = false,chartHtml=undefined;
        if(chartType == 'scatter'){
            disabled = true;
        }
        let pointIds = [];
        if(dimensionIds){
            pointIds = dimensionIds;
        }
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
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId} model={model} current={pointIds}
                                              onPointIdChange={this.getTrendDimensionIds.bind(this)}>
                        </FeaturesMultipleTree>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary"  loading={this.state.isLoading} onClick={this.handleQueryCorrelationMatrixData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                {
                    correlations ?
                        <div className='v-right-chart'>
                            <div className='v-table-td'>
                                <PointsCorrelationTable model={model} lang={lang} tableColumns={dimensionIds} correlations={correlations} metricSet={metricSet}
                                                        pageSize={50} chartType={chartType} onChange={this.getScatterDimensionIds.bind(this)}>
                                </PointsCorrelationTable>
                            </div>
                            <div className="v-border-top">
                                <Card title={cardTitleHtml} extra={exportForm} >
                                    {chartHtml}
                                </Card>
                            </div>
                        </div> : ''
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
        this.getDimensions(this.props);
    }

    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
            this.getDimensions(nextProps);
        }
    }

    getDimensions(nowProps){
        const {partId} = nowProps.params;
        const {parts} = nowProps;
        if(partId){
            const model = parts.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions || !dimensions.count()){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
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

    handleQueryCorrelationMatrixData(){
        const {data,dimensionIds} = this.state;
        this.handleGetCorrelationMatrixData(data,dimensionIds);
    }

    handleGetCorrelationMatrixData(data,dimensionIds){
        if (this.state.isLoading) {return false;}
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
        this.setState({isLoading : true});
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
            dimensionIds: pointIds,
            diligentMode : true
        };
        if(regionId){
            options.regionId = regionId;
        }else if(partId && !regionId){
            options.modelId = partId;
        }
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
            }
            this.props.setError(err);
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

    listMetricsRequest(pointIds,data){
        let options = {
            limit: data.limit,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            codes: data.codes,
            includeMetricSet: false,
            dimensionIds: pointIds,
            diligentMode : true
        };
        metricSetApi.getMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    metricSet: body.metricSet,
                });
            }
        });
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId){
            const {parts} = this.props;
            const model = parts.getById(partId);
            return model;
        }
        return null;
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
        let exportData = JSON.stringify({
            "ModelId" : parseInt(partId,10),
            "Codes" : data.codes,
            "Limit" : data.limit,
            "TimeFrom" : data.timeFrom,
            "TimeTo" : data.tomeTo,
            "dimensionIds" : pointIds,
            "regionId" : parseInt(regionId,10),
        });
        return exportData;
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
        'regions',
        'dimensions',
        'parts'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});