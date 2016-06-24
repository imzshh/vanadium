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
            timeFrom: new Date('2015/8/7'),
            timeTo: new Date('2016/2/1'),
            period: 2,
            duritionType: '1',
            displayType: '0',
            reportIndexes: '0',
            directionSelected: ['x-y-z']
        };
    }

    render() {
        const {lang, reportChartData} = this.props;
        const {period,reportIndexes,displayType} = this.state;
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <ReportTimeTypeForm lang={lang} onGetData={this.handlePeriodChanged.bind(this)}/>
                    </Card>
                    <Card title={lang.timeAndShowFormatter}>
                        <TimeAndShowFormatterForm type={period} lang={lang} onGetData={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Card title={lang.paramSelect}>
                        <div className='v-form-center'>
                            <RadioGroup defaultValue="0" onChange={this.handleReportIndexesChanged.bind(this)}
                                        value={reportIndexes}>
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
                                         reportIndexes={reportIndexes}
                                         displayType={displayType} lang={lang}></CpPpReportChart>
                    </Card>
                </Col>
            </div>
        )
    }

    handlePeriodChanged(value) {
        this.setState({
            period: value
        });
    }

    getTimeAndShowFormatterFormData(data){
        let displayType = '0';
        if(data.showFormatter == "showPercentage"){
            displayType = '1';
        }
        this.setState({
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            duritionType: data.showType,
            displayType: displayType
        });
    }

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
        if(!partId || isNaN(parseInt(partId))){
            const {lang} = this.props;
            message.error(lang.noSelectedpart);
            return;
        }
        const {timeFrom,duritionType,period,displayType,reportIndexes,directionSelected} = this.state;
        let timeTo = undefined;
        if(timeFrom){
            let date = timeFrom.split('-');
            timeTo = (parseInt(date[0]) + 1) + '-' + date[1] + '-' + date[2];
            if(period == 16){
                timeTo = this.state.timeTo;
            }
        }
        let options = {
            duritionType: duritionType,
            period: period,
            displayType: displayType,
            reportIndexes: reportIndexes,
            directionSelected: directionSelected,
            timeFrom : timeFrom,
            timeTo : timeTo
        };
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