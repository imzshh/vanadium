/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {
    Row,
    Col,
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
    Card,
    Select, message
} from 'antd';
import CpPpReportChart from '../components/cpPpReportChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import ExportAction from '../actions/exportActions';

const RadioGroup = Radio.Group;
const TreeNode = Tree.TreeNode;

class CpPpPage extends Component {

    constructor() {
        super();
        this.state = {
            formatter: null,
            //timeFrom: new Date('2015/8/7'),
            //timeTo: new Date('2016/2/1'),
            period: '2',
            statisticPeriodType: '2',
            //duritionType: '1',
            displayType: '0',
            reportIndexes: '0',
            directionSelected: ['x-y-z'],
            //disabledDuritionType: true,
            //disabledTimeTo: true,
        };
    }

    render() {
        const {lang, reportChartData} = this.props;
        return (
            <div className='v-chart-page'>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <ReportTimeTypeForm lang={lang} onGetData={this.handlePeriodChanged.bind(this)}/>
                    </Card>
                    <Card title={lang.timeAndShowFormatter}>
                        <TimeAndShowFormatterForm type={this.state.statisticPeriodType} lang={lang} onGetData={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Card title={lang.paramSelect}>
                        <div className='v-form-center'>
                            <RadioGroup defaultValue="0" onChange={this.handleReportIndexesChanged.bind(this)}
                                        value={this.state.reportIndexes}>
                                <Radio key="cp" value='0'>CP</Radio>
                                <Radio key="cpk" value='1'>CPK</Radio>
                                <Radio key="pp" value='2'>PP</Radio>
                                <Radio key="ppk" value='3'>PPK</Radio>
                            </RadioGroup>
                        </div>
                    </Card>
                    <Card title={lang.directionSelect}>
                        <Tree showLine multiple checkable defaultExpandedKeys={['x-y-z']}
                              defaultCheckedKeys={['x-y-z']}
                              onCheck={this.handleDirectionCheckedChanged.bind(this)}>
                            <TreeNode title={lang.all} key="x-y-z">
                                <TreeNode title="X" key="x"></TreeNode>
                                <TreeNode title="Y" key="y"></TreeNode>
                                <TreeNode title="Z" key="z"></TreeNode>
                            </TreeNode>
                        </Tree>
                    </Card>
                    <div className='v-btn'>
                        <Button type="primary" onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <Col className='v-right-chart'>
                    <Card>
                        <CpPpReportChart reportChartData={reportChartData}
                                         reportIndexes={this.state.reportIndexes}
                                         displayType={this.state.displayType} lang={lang}></CpPpReportChart>
                    </Card>
                </Col>
            </div>
        )
    }

    handlePeriodChanged(e) {
        console.log("uhssjs",e);
        //this.setState({
        //    period: e.target.value
        //});
    }

    getTimeAndShowFormatterFormData(data){
        this.setState({
            formatter: data
        });
    }

    //handleReportTimeFromChanged(value) {
    //    this.setState({timeFrom: value});
    //}
    //
    //handleReportTimeToChanged(value) {
    //    this.setState({timeTo: value});
    //}

    //handleDuritionTypeChanged(value) {
    //    this.setState({duritionType: value});
    //}
    //
    //handleDisplayTypeChanged(value) {
    //    this.setState({displayType: value});
    //}

    handleReportIndexesChanged(e) {
        this.setState({reportIndexes: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({directionSelected: checkedKeys});
    }

    handleQueryClick() {
        let options = this._handleQuery();
        this.props.listCpPpReportReqeuest(options);
    }

    handleExportPdf() {
        let options = this._handleQuery();
        ExportAction('cpPpReport', options);
    }

    _handleQuery() {
        const {partId,regionId} = this.props.params;
        if(!partId){
            message.error('请先选择相关设备!');
            return;
        }
        let options = {
            duritionType: this.state.duritionType,
            period: this.state.period,
            displayType: this.state.displayType,
            reportIndexes: this.state.reportIndexes,
            directionSelected: this.state.directionSelected,
        };
        if (this.state.timeFrom && this.state.timeTo) {
            options.timeFrom = this.state.timeFrom.toDateString();
            options.timeTo = this.state.timeTo.toDateString();
        }
        if (regionId) {
            Object.assign(options, {regionId: regionId});

        }else{
            Object.assign(options, {partId: partId});
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: CpPpPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'lang',
        'reportChartData'
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'listCpPpReportReqeuest'
    ]
});