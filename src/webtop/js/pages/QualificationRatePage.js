/**
 * Created by jianglei on 2016/4/11.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import QualificationRateReportChart from '../components/QualificationRateReportChart';
import SamplesSettingModal from '../components/SamplesSettingModal';
import ExportAction from '../actions/exportActions';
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
    Select, message
} from 'antd';

const createForm = Form.create;
const RangePicker = DatePicker.RangePicker;
const RadioGroup = Radio.Group;
const FormItem = Form.Item;

class QualificationRatePage extends Component {
    constructor() {
        super();
        this.state = {
            timeFrom: null,
            timeTo: null,
            limit: 50,
            codes: '',
            queryType: 'sample',
            isTrendSelected: true,
            isSpecSelected: true,
            isRejectSelected: true,
            isOutofRejectSelected: false,
            isUndeterminedSelected: false,
            period: '2',
            periodDate: new Date('2013/3/1'),
            queryTypeDisabled: true,
            showType: 'number',
            sampleContent: '',
            sampleFormData: null,
            sampleVisible: false,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        };
    }

    render() {
        const {lang, regionFeatures, qualificationRate} = this.props;
        const {sampleContent, sampleVisible, SamplesSettingModal} = this.state;
        let children = [];
        if (regionFeatures) {
            regionFeatures[1].forEach(code=> {
                children.push(<Option key={code}>{code}</Option>);
            });
        }
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                        <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        {sampleContent}
                    </Card>
                    <Card title={lang.showFormatter}>
                        <RadioGroup defaultValue={this.state.showType} value={this.state.showType}
                                    onChange={this.handleShowTypeChanged.bind(this)}>
                            <Radio key="number" value="number">{lang.number}</Radio>
                            <Radio key="percentage" value="percentage">{lang.percentage}</Radio>
                        </RadioGroup>
                    </Card>
                    <Card title={lang.selectQueryType}>
                        <RadioGroup defaultValue={this.state.queryType} onChange=
                            {this.handleQueryTypeChanged.bind(this)} value={this.state.queryType}>
                            <Radio key="sample" value='sample'>{lang.queryBySample}</Radio>
                            <Radio key="region" value='region'
                                   disabled={this.state.queryTypeDisabled}>{lang.queryByRegion}</Radio>
                            <Radio key="period" value='period'>{lang.queryPeriod} </Radio>
                        </RadioGroup>
                    </Card>
                    <Card title={lang.selectProductionTrend}>
                            <Checkbox defaultChecked={this.state.isTrendSelected}
                                      checked={this.state.isTrendSelected}
                                      onChange={this.handleTrendChanged.bind(this)}>Trend</Checkbox>
                            <Checkbox defaultChecked={this.state.isSpecSelected}
                                      checked={this.state.isSpecSelected}
                                      onChange={this.handleSpecChanged.bind(this)}>Spec</Checkbox>
                            <Checkbox defaultChecked={this.state.isRejectSelected}
                                      checked={this.state.isRejectSelected}
                                      onChange={this.handleRejectChanged.bind(this)} disabled>Reject</Checkbox>
                            <Checkbox defaultChecked={this.state.isOutofRejectSelected}
                                      checked={this.state.isOutofRejectSelected}
                                      onChange={this.handleOutofRejectChanged.bind(this)}>Out Of Reject</Checkbox>
                            <Checkbox defaultChecked={this.state.isUndeterminedSelected}
                                      checked={this.state.isUndeterminedSelected}
                                      onChange={this.handleUndeterminedChanged.bind(this)}>Undetermined</Checkbox>
                    </Card>
                    <Card title={lang.queryCondtionByDate}>
                        <Row>
                            <Col span="6">{lang.dateSelect}:</Col>
                            <Col><DatePicker size="small" defaultValue={this.state.periodDate}
                                             value={this.state.periodDate}
                                             onChange={this.handleDateSelectChanged.bind(this)}/></Col>
                        </Row>
                        <Row >
                            <Col>
                                <RadioGroup defaultValue={this.state.period} value={this.state.period}
                                            onChange={this.handleDateDataSelectChanged.bind(this)}
                                            size="small" >
                                    <Radio key="day" style={{display: 'block'}} value='2'>{lang.selectCurrentDayData} </Radio>
                                    <Radio key="week" style={{display: 'block'}} value='4'>{lang.selectCurrentWeekData} </Radio>
                                    <Radio key="month" style={{display: 'block'}} value='8'>{lang.selectCurrentMonthData} </Radio>
                                </RadioGroup>
                            </Col>
                        </Row>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleDataQuery.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card>
                        <QualificationRateReportChart
                            qualificationRate={qualificationRate}
                            isTrendSelected={this.state.isTrendSelected}
                            isSpecSelected={this.state.isSpecSelected}
                            isRejectSelected={this.state.isRejectSelected}
                            isOutofRejectSelected={this.state.isOutofRejectSelected}
                            isUndeterminedSelected={this.state.isUndeterminedSelected}
                            showType={this.state.showType}></QualificationRateReportChart>
                    </Card>
                </div>
            </div>
        )
    }

    componentWillReceiveProps(newProps) {
        const {partId,regionId} = this.props.params;
        let type = 'part',id = partId;
        if (regionId) {
            type = 'region';
            id = regionId;
            this.setState({
                queryTypeDisabled: true
            });
        }else{
            this.setState({
                queryTypeDisabled: false
            });
        }
        if(partId != newProps.params.partId || regionId != newProps.params.regionId){
            this.props.listRegionFeaturesRequest(type, id);
        }
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
    }

    handleClick(){
        this.setState({
            sampleVisible: true,
            SamplesSettingModal: createForm()(SamplesSettingModal)
        });
    }

    handleShowTypeChanged(e) {
        this.setState({
            showType: e.target.value,
        });
    }

    handleQueryTypeChanged(e) {
        this.setState({
            queryType: e.target.value,
        });
    }

    handleTrendChanged(e) {
        this.setState({
            isTrendSelected: e.target.checked,
        });
    }

    handleSpecChanged(e) {
        this.setState({
            isSpecSelected: e.target.checked,
        });
    }

    handleRejectChanged(e) {
        this.setState({
            isRejectSelected: e.target.checked,
        });
    }

    handleOutofRejectChanged(e) {
        this.setState({
            isOutofRejectSelected: e.target.checked,
        });
    }

    handleUndeterminedChanged(e) {
        this.setState({
            isUndeterminedSelected: e.target.checked,
        });
    }

    handleDateSelectChanged(value) {
        this.setState({
            periodDate: value,
        });
    }

    handleDateDataSelectChanged(e) {
        this.setState({
            period: e.target.value,
        });
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('qualificationRateReport', options);
    }

    _handleQuery() {
        const {partId,regionId} = this.props.params;
        const {sampleFormData} = this.state;
        if(!partId || isNaN(parseInt(partId))){
            message.error('请选择相关设备!');
            return;
        }
        if(!sampleFormData){
            return;
        }
        var options = {
            queryType: this.state.queryType,
            limit: sampleFormData.limit,
            codes: sampleFormData.codes,
            periodDate: this.state.periodDate.toDateString(),
            period: this.state.period,
            modelId: partId,
            regionId: regionId,
            isTrendSelected: this.state.isTrendSelected,
            isSpecSelected: this.state.isSpecSelected,
            isRejectSelected: this.state.isRejectSelected,
            isOutofRejectSelected: this.state.isOutofRejectSelected,
            isUndeterminedSelected: this.state.isUndeterminedSelected,
        };
        if (this.state.timeFrom && this.state.timeTo) {
            options.timeFrom = sampleFormData.timeFrom.toDateString();
            options.timeTo = sampleFormData.timeTo.toDateString();
        }
        return options;
    }

    handleDataQuery() {
        let options = this._handleQuery();
        this.props.getQualificationRateRequest(options);
    }

    getFormData(values){
        let sampleContent = '';
        if(values){
            let timeFrom = this.formatTime(values.timeFrom,'-');
            let timeTo = this.formatTime(values.timeTo,'-');
            values.timeFrom = timeFrom;
            values.timeTo = timeTo;
            sampleContent = '最近'+ values.limit + '个样本' + ',测量时间从'+ timeFrom + '到' + timeTo;
            if(!timeFrom || !timeTo){
                sampleContent = '最近'+ values.limit + '个样本';
            }
        }
        this.setState({
            sampleFormData: values,
            sampleContent: sampleContent
        });
    }

    formatTime(time,symbol){
        if(time) {
            let year = time.getFullYear();
            let month = time.getMonth() + 1 >= 10 ? time.getMonth() + 1 : '0' + (time.getMonth() + 1);
            let day = time.getDate() >= 10 ? time.getDate() : '0' + time.getDate();
            let hour = time.getHours() >= 10 ? time.getHours() : '0' + time.getHours();
            let minute = time.getMinutes() >= 10 ? time.getMinutes() : '0' + time.getMinutes();
            let second = time.getSeconds() >= 10 ? time.getSeconds() : '0' + time.getSeconds();
            if(symbol){
                return year + symbol + month + symbol + day + ' ' + hour + ':' + minute + ':' + second;
            }
            return year + '/' + month + '/' + day + ' ' + hour + ':' + minute + ':' + second;
        }
        return '';
    }
}

export default reduxUtility.connectComponent({
    component: QualificationRatePage,
    stateProps: [
        'appState',
        'currentUser',
        'regionFeatures',
        'error',
        'lang',
        'qualificationRate'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listRegionFeaturesRequest',
        'getQualificationRateRequest'
    ]
});