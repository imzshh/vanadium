/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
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
            timeFrom: new Date(),
            timeTo: undefined,
            duritionType: '1',
            displayType: '0',
            period: 2,
            reportIndexes: '0',
            directionSelected: ['x-y-z']
        };
    }

    render() {
        const {lang, reportChartData} = this.props;
        const {period,reportIndexes,displayType,timeFrom,timeTo,duritionType} = this.state;
        let showFormatter = 'showNumber';
        if(displayType == "1"){
            showFormatter = 'showPercentage';
        }
        let data = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: duritionType,
            showFormatter: showFormatter
        };
        return (
            <div>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <ReportTimeTypeForm lang={lang} data={period} onChange={this.handlePeriodChanged.bind(this)}/>
                    </Card>
                    <Card title={lang.timeAndShowFormatter}>
                        <TimeAndShowFormatterForm type={period} data={data} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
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
                    </div>
                </div>
                <div className='v-right-chart-top-tools'>
                    <div className='v-export-btn'>
                        <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                    </div>
                </div>
                <div className='v-right-chart-content'>
                    <Card title={lang.cpCpkReport}>
                        <CpPpReportChart reportChartData={reportChartData} animation={false}
                                         reportIndexes={reportIndexes}
                                         displayType={displayType} lang={lang}></CpPpReportChart>
                    </Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('cpPpPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                period: data.period,
                timeFrom: data.timeFrom || new Date(),
                timeTo: data.timeTo,
                duritionType: data.duritionType,
                displayType: data.displayType
            });
        }
    }

    componentDidMount(){
        this.handleQueryClick();
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            let options = this._handleQuery(nextProps,nextState);
            nextProps.listCpPpReportReqeuest(options);
        }
    }

    handlePeriodChanged(value) {
        const {timeFrom,timeTo,duritionType,period,displayType} = this.state;
        this.setState({
            period: value
        });
        let options = {
            period: period,
            timeFrom: timeFrom,
            timeTo: timeTo,
            duritionType: duritionType,
            displayType: displayType
        };
        webtop.setLocalStorageItem('cpPpPage',JSON.stringify(options));
    }

    getTimeAndShowFormatterFormData(data){
        const {period} = this.state;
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
        let options = {
            period: period,
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            duritionType: data.showType,
            displayType: displayType
        };
        webtop.setLocalStorageItem('cpPpPage',JSON.stringify(options));
    }

    handleReportIndexesChanged(e) {
        this.setState({reportIndexes: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({directionSelected: checkedKeys});
    }

    handleQueryClick() {
        let options = this._handleQuery(this.props,this.state);
        this.props.listCpPpReportReqeuest(options);
    }

    handleExportPdf() {
        let options = this._handleQuery(this.props,this.state);
        ExportAction('cpPpReport', options);
    }

    _handleQuery(nowProps,nowState) {
        const {partId,regionId} = nowProps.params;
        if(!partId || isNaN(parseInt(partId))){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const {timeFrom,reportIndexes,directionSelected} = this.state;
        const {duritionType,period,displayType} = nowState;
        let timeTo = undefined;
        if(timeFrom){
            if(timeFrom.constructor === Date){
                timeTo = `${timeFrom.getFullYear()}-${timeFrom.getMonth() + 1}-${timeFrom.getDate()}`;
            }else{
                let date = timeFrom.split('-');
                timeTo = (parseInt(date[0]) + 1) + '-' + date[1] + '-' + date[2];
            }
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