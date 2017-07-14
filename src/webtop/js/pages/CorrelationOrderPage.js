/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import CorrelationArrangementGrid from '../components/CorrelationArrangementGrid';
import * as correlationApi from '../apis/correlationApi';
import ExportAction from '../actions/exportActions';
import  SamplesSettingCard from  '../components/SamplesSettingCard';
import FeaturesMultipleTree from '../components/FeaturesMultipleTree';
import LoadingControl from 'LoadingControl';

import {Card, Form, Button, InputNumber, Radio, message, Spin} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

class CorrelationOrderPage extends Component {

    constructor() {
        super();
        this.state = {
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            isLoading : false,
            correlationData: null,
            topNOrGreatThan: 'topN',
            isPositive: false,
            topN: 3,
            greatThan: 0.5,
            dimensionIds : null
        };
    }

    render() {
        const {lang} = this.props;
        const {regionId,partId} = this.props.params;
        let model = this.getModel();
        const {sampleFormData,topN,greatThan,topNOrGreatThan,dimensionIds,isLoading} = this.state;
        let pointIds = [];
        if(dimensionIds){
            pointIds = dimensionIds;
        }
        let disabled = false;
        if(topNOrGreatThan == 'greatThan'){
            disabled = true;
        }
        const formItemLayout = {
            labelCol: { span: 5 },
            wrapperCol: { span: 19}
        };
        const correlationFormItemLayout = {
            wrapperCol: { span: 24}
        };
        let topNum = 0,greatThanNum = 0;

        if(disabled){
            greatThanNum = greatThan;
        }else{
            topNum = topN;
        }
        const treeStyle = {
            minHeight: 'calc(100vh - 580px)',
            maxHeight: 'calc(100vh - 520px)',
            overflow:'auto'
        };
        const exportData = this.getExportData(greatThanNum,topNum);
        const exportUrl =`/export/CorrelationOrderExport?${exportData}`;

        return <div>
            <div className='v-left-form'>
                <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}/>
                <Card>
                    <Form horizontal>
                        <FormItem {...formItemLayout}>
                            <RadioGroup onChange={this.handleAmountChanged.bind(this)} value={topNOrGreatThan}>
                                <Radio key="topN" value='topN'>
                                    {lang.showTop}
                                    <InputNumber value={topN} disabled={disabled}
                                                  onChange={this.onTopNChanged.bind(this)}/>
                                    {lang.dimensions}
                                </Radio>
                                <Radio key="greatThan" value='greatThan'>
                                    {lang.displayFactorGT}
                                    <InputNumber value={greatThan} step={0.01} disabled={!disabled}
                                                   onChange={this.onGreatThanChanged.bind(this)}/>
                                    {lang.dimensions}
                                </Radio>
                            </RadioGroup>
                        </FormItem>
                        <FormItem {...correlationFormItemLayout}>
                            {lang.correlation}：
                            <RadioGroup onChange={this.onPositiveChanged.bind(this)} value={this.state.isPositive}>
                                <RadioButton key="true" value={true}>{lang.positiveCorrelation}</RadioButton>
                                <RadioButton key="false" value={false}>{lang.negativeCorrelation}</RadioButton>
                            </RadioGroup>
                        </FormItem>
                    </Form>
                </Card>
                <Card title={lang.pointSelect}>
                        <FeaturesMultipleTree style={treeStyle} multiple={true} lang={lang} regionId={regionId}
                                              model={model} current={pointIds} partId={partId}
                                              onPointIdChange={this.getDimensionIds.bind(this)}/>
                </Card>
                <div className='v-btn'>
                    <div className="v-query-btn">
                        <Button type="primary" loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
            </div>
            <div className='v-right-chart-top-tools'>
                <div className='v-export-btn'>
                    <a href={exportUrl}>{lang.export}</a>
                    {/*<form className="excelExportForm" action={exportUrl} method="Post">*/}
                        {/*<input type="hidden" name="exportDataPost" value={exportData} />*/}
                        {/*<Button className="exportDataButton" type="ghost" htmlType="submit" style={{border: "none",color: "#2db7f5"}}>{lang.export}</Button>*/}
                    {/*</form>*/}
                </div>
            </div>
            <div className='v-right-chart-content'>
                {
                    isLoading ? <LoadingControl isLoading={isLoading}/> :
                        <CorrelationArrangementGrid correlationArrangements={this.state.correlationArrangements}/>
                }
            </div>
        </div>
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {partId} = this.props.params;
        const {parts,getModelDetailRequest} = this.props;
        if(partId){
            const model = parts.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions){
                    getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillReceiveProps(nextProps) {
        const {partId,regionId} = nextProps.params;
        const {parts} = nextProps;
        const isUpdate = partId != this.props.params.partId ||
                regionId != this.props.params.regionId;
        if(isUpdate){
            this.setState({
                dimensionIds: null
            });
        }
    }

    componentDidUpdate(nextProps){
        const {parts,getModelDetailRequest} = this.props;
        const {partId,regionId} = this.props.params;
        const isUpdate = nextProps.params.partId != partId ||
            nextProps.params.regionId != regionId;
        if(isUpdate){
            this.getCorrelationData(options);
        }
        if(partId){
            const model = parts.getById(partId);
            if(model){
                const dimensions = model.get('dimensions');
                if(!dimensions){
                    getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleExportPdf() {
        let options = this.setRequestParams();
        if(options){
            ExportAction('correlationReport', options);
        }else{
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }

    handleAmountChanged(e){
        this.setState({
            topNOrGreatThan: e.target.value
        });
    }

    onTopNChanged(value) {
        this.setState({
            topN: value
        });
    }

    onGreatThanChanged(value) {
        this.setState({
            greatThan: value
        });
    }

    onPositiveChanged(e) {
        this.setState({
            isPositive: e.target.value
        });
    }

    getCorrelationData(){
        const options = this.setRequestParams();
        if (this.state.isLoading) {
            return false;
        }
        this.setState({
            isLoading : true
        },() => {
            correlationApi.getCorrelationData(options).then(({response, body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        correlationArrangements: body.correlationArrangements,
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
        });
    }

    handleQuery() {
        this.getCorrelationData();
    }

    setRequestParams() {
        const {partId} = this.props.params;
        const {sampleFormData,topN,isPositive,greatThan,topNOrGreatThan, dimensionIds} = this.state;
        if(!partId){
            return;
        }
        if(!dimensionIds || !dimensionIds.length){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
            return null;
        }
        let pointIds = [],dimensionIdObj = {};
        dimensionIds.forEach(dimensionId => {
            let id = (dimensionId.split('_'))[1];
            let name = (dimensionId.split('_'))[0];
            if(name == 'dimension' && !dimensionIdObj['dimension_'+ id]){
                dimensionIdObj['dimension_'+ id] = 1;
                pointIds.push(parseInt(id,10));
            }
        });
        let topNum = 0,greatThanNum = 0;
        if(topNOrGreatThan == 'topN'){
            topNum = topN;
        }else if(topNOrGreatThan == 'greatThan'){
            greatThanNum = greatThan;
        }
        return {
            modelId: partId,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            topN: topNum,
            isPositive: isPositive,
            greatThan: greatThanNum,
            dimensionIds: pointIds
        };
    }

    getDimensionIds(value){
        this.setState({
            dimensionIds: value
        });
    }

    getModel(){
        const {partId} = this.props.params;
        if(partId){
            const {parts} = this.props;
            return parts.getById(partId);
        }
        return null;
    }

     getExportData (greatThanNum,topNum){
        const {sampleFormData,isPositive,dimensionIds} = this.state;
        const {partId,regionId} = this.props.params;
        let pointIds = [],dimensionIdObj = {};
        if(dimensionIds){
            dimensionIds.forEach(dimensionId => {
                let id = (dimensionId.split('_'))[1];
                let name = (dimensionId.split('_'))[0];
                if(name == 'dimension' && !dimensionIdObj['dimension_'+ id]){
                    dimensionIdObj['dimension_'+ id] = 1;
                    pointIds.push(id);
                }
            });
        }
         const options = {
            "PartId" : partId,
            "IsPositive" : isPositive,
            "GreatThan" : greatThanNum,
            "TopN" : topNum,
            "Codes" : sampleFormData.codes,
            "Limit" : sampleFormData.limit,
            "TimeFrom" : sampleFormData.timeFrom,
            "TimeTo" : sampleFormData.timeTo,
            "dimensionIds" : pointIds,
            "regionId" : regionId
         };
         let queryUrl = '';
         Object.keys(options).forEach((key,index) => {
             queryUrl += index == 0 ? `${key}=${options[key]}` : `&${key}=${options[key]}`;
         });
         return queryUrl;
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationOrderPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'lang',
        'parts',
        'dimensions',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'setError',
        'getModelDetailRequest',
    ]
});
