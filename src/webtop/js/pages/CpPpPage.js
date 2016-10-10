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
            statisticPeriodType: 1,
            stackedBarDisplayType: '0',
            reportDurationType: 2,
            reportStatType: '0',
            directionSelected: ['x-y-z'],
            reportChartData : null
        };
    }

    render() {
        const {lang} = this.props;
        const {reportDurationType,reportStatType,stackedBarDisplayType,timeFrom,timeTo,statisticPeriodType,reportChartData,directionSelected} = this.state;
        let showFormatter = 'number';
        if(stackedBarDisplayType == "1"){
            showFormatter = 'percentage';
        }
        let data = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: statisticPeriodType
        };
        console.log(777,data);
        let regionId = this.props.params["regionId"] ? this.props.params["regionId"] : 0;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/CpPpExport?TimeFrom=${timeFrom}&timeTo=${timeTo}&StatisticPeriodType=${statisticPeriodType}&ReportDurationType=${reportDurationType}&StackedBarDisplayType=${stackedBarDisplayType}&ReportStatType=${reportStatType}&DirectionSelected=${directionSelected}&RegionId=${regionId}&PartId=${partId}&RegionId=${regionId}`
        const cardSwitchHtml = <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}></ShowFormatterCard>;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <div className="v-form-center">
                            <ReportTimeTypeForm lang={lang} data={reportDurationType} onChange={this.handlePeriodChanged.bind(this)}/>
                        </div>
                    </Card>
                    <Card title={lang.time}>
                        <TimeAndShowFormatterForm type={reportDurationType} data={data} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Card title={lang.paramSelect}>
                        <div className='v-form-center'>
                            <RadioGroup defaultValue="0" onChange={this.handleReportIndexesChanged.bind(this)}
                                        value={reportStatType}>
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
                                         reportStatType={reportStatType}
                                         stackedBarDisplayType={stackedBarDisplayType} lang={lang}></CpPpReportChart>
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
                reportDurationType: data.reportDurationType || 2,
                timeFrom: data.timeFrom || new Date(),
                timeTo: data.timeTo,
                statisticPeriodType: data.statisticPeriodType || 1,
                stackedBarDisplayType: data.stackedBarDisplayType || '0'
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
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
        let stackedBarDisplayType = '0';
        if(e.target.value == "percentage"){
            stackedBarDisplayType = '1';
        }
        this.setState({
            stackedBarDisplayType: stackedBarDisplayType
        });
    }

    handlePeriodChanged(value) {
        this.setState({
            reportDurationType: value
        });
    }

    getTimeAndShowFormatterFormData(data){
        this.setState({
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            statisticPeriodType: data.showType
        });
    }

    handleReportIndexesChanged(e) {
        this.setState({reportStatType: e.target.value});
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({directionSelected: checkedKeys});
    }

    handleQueryClick() {
        const {timeFrom,timeTo,statisticPeriodType,reportDurationType,stackedBarDisplayType} = this.state;
        let data = {
            reportDurationType: reportDurationType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            statisticPeriodType: statisticPeriodType,
            stackedBarDisplayType: stackedBarDisplayType
        };
        if(reportDurationType != 16 || reportDurationType != 'any'){
            data.timeFrom = timeTo;
        }
        console.log(666,data);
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

    _handleQuery(nowProps,nowState) {
        const {partId,regionId} = nowProps.params;
        if(!partId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const {timeFrom,reportStatType,directionSelected} = this.state;
        const {statisticPeriodType,reportDurationType,stackedBarDisplayType} = nowState;
        let timeTo = undefined;
        if(timeFrom){
            if(timeFrom.constructor === Date){
                timeTo = `${timeFrom.getFullYear()}-${timeFrom.getMonth() + 1}-${timeFrom.getDate()}`;
            }
            else{
                let date = timeFrom.split('-');
                timeTo = (parseInt(date[0]) + 1) + '-' + date[1] + '-' + date[2];
            }
            if(reportDurationType == 16){
                timeTo = this.state.timeTo;
            }
        }
        let options = {
            statisticPeriodType: statisticPeriodType,
            reportDurationType: reportDurationType,
            stackedBarDisplayType: stackedBarDisplayType,
            reportStatType: reportStatType,
            dimensionCategories: directionSelected,
            timeFrom : timeFrom,
            timeTo : timeTo
        };
        if (regionId) {
            options.regionId = regionId;
        } else {
            options.modelId = partId;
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