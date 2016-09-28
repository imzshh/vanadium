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
import ShowFormatterCard from '../components/ShowFormatterCard';
import * as CpPpApi from '../apis/cpPpReportApi';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const TreeNode = Tree.TreeNode;

class CpPpPage extends Component {

    constructor() {
        super();
        this.state = {
            isLoading: false,
            timeFrom: new Date(),
            timeTo: undefined,
            duritionType: '1',
            displayType: '0',
            period: 2,
            reportIndexes: '0',
            directionSelected: ['x-y-z'],
            reportChartData : null
        };
        this.isMountedFlag = true;
    }

    render() {
        const {lang} = this.props;
        const {period,reportIndexes,displayType,timeFrom,timeTo,duritionType,reportChartData,directionSelected} = this.state;
        let showFormatter = 'number';
        if(displayType == "1"){
            showFormatter = 'percentage';
        }
        let data = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: duritionType
        };
        let regionId = this.props.params["regionId"] ? this.props.params["regionId"] : 0;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/CpPpExport?TimeFrom=${timeFrom}&timeTo=${timeTo}&DuritionType=${duritionType}&Period=${period}&DisplayType=${displayType}&ReportIndexes=${reportIndexes}&DirectionSelected=${directionSelected}&RegionId=${regionId}&PartId=${partId}&RegionId=${regionId}`
        const cardSwitchHtml = <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}></ShowFormatterCard>;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <div className="v-form-center">
                            <ReportTimeTypeForm lang={lang} data={period} onChange={this.handlePeriodChanged.bind(this)}/>
                        </div>
                    </Card>
                    <Card title={lang.time}>
                        <TimeAndShowFormatterForm type={period} data={data} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Card title={lang.paramSelect}>
                        <div className='v-form-center'>
                            <RadioGroup defaultValue="0" onChange={this.handleReportIndexesChanged.bind(this)}
                                        value={reportIndexes}>
                                <RadioButton key="cp" value='0'>CP</RadioButton>
                                <RadioButton key="cpk" value='1'>CPK</RadioButton>
                                <RadioButton key="pp" value='2'>PP</RadioButton>
                                <RadioButton key="ppk" value='3'>PPK</RadioButton>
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
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardSwitchHtml} extra={cardButtonHtml}>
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
            this.reqeuestListCpPpReport(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getShowFormatterValue(e){
        let displayType = '0';
        if(e.target.value == "percentage"){
            displayType = '1';
        }
        this.setState({
            displayType: displayType
        });
    }

    handlePeriodChanged(value) {
        this.setState({
            period: value
        });
    }

    getTimeAndShowFormatterFormData(data){
        this.setState({
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            duritionType: data.showType
        });
    }

    handleReportIndexesChanged(e) {
        this.setState({reportIndexes: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({directionSelected: checkedKeys});
    }

    handleQueryClick() {
        const {timeFrom,timeTo,duritionType,period,displayType} = this.state;
        let data = {
            period: period,
            timeFrom: timeFrom,
            timeTo: timeTo,
            duritionType: duritionType,
            displayType: displayType
        };
        webtop.setLocalStorageItem('cpPpPage',JSON.stringify(data));
        let options = this._handleQuery(this.props,this.state);
        this.reqeuestListCpPpReport(options);
    }
    reqeuestListCpPpReport(options)
    {
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        CpPpApi.listcPPpReport(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false,
                    reportChartData: body.commonChartDataList
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }

    handleExportPdf() {
        let options = this._handleQuery(this.props,this.state);
        ExportAction('cpPpReport', options);
    }

    _handleQuery(nowProps,nowState) {
        const {partId,regionId} = nowProps.params;
        if(!partId){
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
            }
            else{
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
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'setError'
    ]
});