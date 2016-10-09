/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import CorrelationArrangementGrid from '../components/CorrelationArrangementGrid';
import * as correlationApi from '../apis/correlationApi';
import  SamplesSettingCard from  '../components/SamplesSettingCard';
import * as typeUtility from '../utilities/typeUtility';

import {
    Row,
    Col,
    Card,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal
} from 'antd';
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
            greatThan: 0.5
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData,topN,greatThan,topNOrGreatThan,isPositive} = this.state;
        let disabled = false;
        if(topNOrGreatThan == 'greatThan'){
            disabled = true;
        }
        const formItemLayout = {
            labelCol: { span: 4 },
            wrapperCol: { span: 19 ,offset:1}
        };
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let topNum = 0,greatThanNum = 0;

        if(disabled){
            greatThanNum = greatThan;
        }else{
            topNum = topN;
        }
        const exportUrl =`/export/CorrelationOrderExport?PartId=${partId}&IsPositive=${isPositive}&GreatThan=${greatThanNum}&TopN=${topNum}&Codes=${sampleFormData.codes}&Limit=${sampleFormData.limit}&TimeFrom=${sampleFormData.timeFrom}
        &TimeTo=${sampleFormData.tomeTo}`;
        return <div>
            <div className='v-left-form'>
                <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                <Card>
                    <Form form={this.props.form} horizontal>
                        <FormItem {...formItemLayout}>
                            <RadioGroup onChange={this.handleAmountChanged.bind(this)} value={topNOrGreatThan}>
                                <Radio key="topN" value='topN'>{lang.showBefore}<InputNumber value={topN} disabled={disabled}
                                                                                             onChange={this.onTopNChanged.bind(this)}/>个测点</Radio>
                                <Radio key="greatThan" value='greatThan'>显示系数大于<InputNumber value={greatThan} step={0.1} disabled={!disabled}
                                                                                    onChange={this.onGreatThanChanged.bind(this)}/>的测点</Radio>
                            </RadioGroup>
                        </FormItem>
                        <FormItem label={lang.correlation} {...formItemLayout}>
                            <RadioGroup onChange={this.onPositiveChanged.bind(this)} value={this.state.isPositive}>
                                <RadioButton key="true" value={true}>{lang.positiveCorrelation}</RadioButton>
                                <RadioButton key="false" value={false}>{lang.negativeCorrelation}</RadioButton>
                            </RadioGroup>
                        </FormItem>
                    </Form>
                </Card>
                <div className='v-btn'>
                    <div className="v-query-btn">
                        <Button type="primary" loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                    </div>
                </div>
            </div>
            <div className='v-right-chart-top-tools'>
                <div className='v-export-btn'>
                    <Button><a href={exportUrl}>{lang.export}</a></Button>
                </div>
            </div>
            <div className='v-right-chart-content'>
                <CorrelationArrangementGrid correlationArrangements={this.state.correlationArrangements}></CorrelationArrangementGrid>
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
        let options = this.setRequestAgrs(this.props);
        if(options){
            this.getCorrelationData(options);
        }
    }

    componentWillUpdate(nextProps) {
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId;
        if(isUpdate){
            let options = this.setRequestAgrs(nextProps);
            if(options){
                this.getCorrelationData(options);
            }else{
                const {lang} = this.props;
                message.error(lang.noSelectedPart);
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
        let options = this.setRequestAgrs(this.props);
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

    getCorrelationData(options){
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        correlationApi.getCorrelationData(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    correlationArrangements: body.correlationArrangements,
                    isLoading : false
                });
            }
        });
    }

    handleQuery() {
        let options = this.setRequestAgrs(this.props);
        if(options){
            this.getCorrelationData(options);
        }else{
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
        }
    }

    setRequestAgrs(nowProps) {
        const {partId} = nowProps.params;
        const {sampleFormData,topN,isPositive,greatThan,topNOrGreatThan} = this.state;
        if(!partId){
            return;
        }
        let topNum = 0,greatThanNum = 0;
        if(topNOrGreatThan == 'topN'){
            topNum = topN;
        }else if(topNOrGreatThan == 'greatThan'){
            greatThanNum = greatThan;
        }
        let options = {
            partId: partId,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            measuredAtFrom: sampleFormData.timeFrom,
            measuredAtTo: sampleFormData.timeTo,
            topN: topNum,
            isPositive: isPositive,
            greatThan: greatThanNum
        };
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationOrderPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'dimensions',
        'regions',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getModelDetailRequest',
    ]
});
