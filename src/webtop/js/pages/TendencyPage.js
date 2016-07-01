import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Row,Col,Radio,Form,Checkbox,Card,Button,Table,message} from 'antd';

const RadioGroup = Radio.Group;
const FormItem = Form.Item;

import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';
import SamplesSettingCard from  '../components/SamplesSettingCard';
import ExportAction from '../actions/exportActions';

class TendencyPage extends Component {

    constructor() {
        super();
        this.state = {
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            isShowCodeModal: false,
            sampleVisible: false,
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            }
        };
    }

    render() {
        const {tendencyMetrics, lang} = this.props;
        const {sampleFormData} = this.state;
        let metrics = [], statistics = [];
        if (tendencyMetrics && tendencyMetrics.length) {
            metrics = tendencyMetrics[0];
            statistics = tendencyMetrics[1];
        }
        return (
            <div className='v-points-chart'>
                    <div className='v-points-form'>
                        <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                        <div className='v-btn'>
                            <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                    <div className='v-points-right-content'>
                        <div className='v-points-right-content-top-tools'>
                            <Form inline>
                                <FormItem label={<span>{lang.chartType}：</span>}>
                                    <RadioGroup value={this.state.chartType}
                                                onChange={this.handleChartTypeChanged.bind(this)}>
                                        <Radio key="line" value='line'>{lang.line}</Radio>
                                        <Radio key="bar" value='bar'>{lang.bar}</Radio>
                                    </RadioGroup>
                                </FormItem>
                                <FormItem label={<span>{lang.showValue}：</span>}>
                                    <RadioGroup value={this.state.valueType}
                                                onChange={this.handleValueTypeChanged.bind(this)}>
                                        <Radio key="a" value='deviation'>{lang.deviation}</Radio>
                                        <Radio key="b" value='measured'>{lang.measured}</Radio>
                                    </RadioGroup>
                                </FormItem>
                                <FormItem label={<span>{lang.others}：</span>}>
                                    <Checkbox defaultChecked={this.state.isShowNullValue}
                                              onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
                                </FormItem>
                            </Form>
                            <div className='v-export-btn'>
                                <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                            </div>
                        </div>
                        <div className='v-points-right-content-chart'>
                            <Card title={lang.tendencyChart}>
                                <TendencyMetricChart
                                    metrics={metrics} chartType={this.state.chartType} valueType={this.state.valueType}
                                    lang={lang} animation={false}
                                    isShowNullValue={this.state.isShowNullValue}></TendencyMetricChart>
                            </Card>
                            <TendencyMetricGrid
                                statistics={statistics} valueType={this.state.valueType}
                                lang={lang}></TendencyMetricGrid>
                        </div>
                    </div>
            </div>
        )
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
        let options = this.setRequestArgs(this.props);
        if(options){
            this.props.listTendencyMetricsReqeuest(options);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
                nextProps.params.regionId != this.props.params.regionId ||
                nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            let options = this.setRequestArgs(nextProps);
            if(options){
                nextProps.listTendencyMetricsReqeuest(options);
            }
        }
    }

    handleExportPdf() {
        let options = this.setRequestArgs(this.props);
        if(options){
            ExportAction('tendencyReport', options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    handleQuery() {
        let options = this.setRequestArgs(this.props);
        if(options){
            this.props.listTendencyMetricsReqeuest(options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    setRequestArgs(nowProps){
        const {pointId} = nowProps.params;
        if(pointId && !isNaN(parseInt(pointId))){
            const {sampleFormData} = this.state;
            let options = sampleFormData;
            options.dimensionId = pointId;
            return options;
        }
        return null;
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleValueTypeChanged(e) {
        this.setState({valueType: e.target.value});
    }

    handleShowNullValueChanged(e) {
        this.setState({isShowNullValue: e.target.checked});
    }
}

export default reduxUtility.connectComponent({
    component: TendencyPage,
    stateProps: [
        'lang',
        'tendencyMetrics'
    ],
    actionProps: [
        'listTendencyMetricsReqeuest'
    ]
});
