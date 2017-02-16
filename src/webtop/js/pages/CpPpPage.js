/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {
    Tree,
    Button,
    Radio,
    Checkbox,
    Card,
    message
} from 'antd';
import CpPpReportChart from '../components/CpPpReportChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';
import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const TreeNode = Tree.TreeNode;
const CheckboxGroup = Checkbox.Group;

class CpPpPage extends Component {

    constructor() {
        super();
        this.state = {
            isLoading: false,
            timeFrom: new Date(),
            timeTo: undefined,
            subTimeFrom: undefined,
            subTimeTo: undefined,
            statisticPeriodType: 1,
            stackedBarDisplayType: '1',
            reportDurationType: 2,
            reportStatType: 'Cp',
            isLabel: true,
            spec: 1,
            reject: 1.33,
            directionSelected: ['x','y','z'],
            reportChartData : null,
            subChartData: null
        };
    }

    render() {
        const {lang} = this.props;
        const {reportDurationType,reportStatType,stackedBarDisplayType,timeFrom,timeTo,statisticPeriodType,reportChartData,
            directionSelected,isLabel,subChartData,spec,reject} = this.state;
        let showFormatter = 'number';
        if(stackedBarDisplayType == "1"){
            showFormatter = 'percentage';
        }
        let data = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: reportDurationType == 16 ? statisticPeriodType : reportDurationType
        };
        const chartSet = {
            reportStatType: reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType,
            isLabel: isLabel,
            showFormatter,
            showType: reportDurationType == 16 ? statisticPeriodType : reportDurationType,
            spec,
            reject,
        };
        let regionId = this.props.params["regionId"] ? this.props.params["regionId"] : 0;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/CpPpExport?TimeFrom=${timeFrom}&timeTo=${timeTo}&StatisticPeriodType=${statisticPeriodType}&ReportDurationType=${reportDurationType}&StackedBarDisplayType=${stackedBarDisplayType}&ReportStatType=${reportStatType}&DirectionSelected=${directionSelected}&RegionId=${regionId}&PartId=${partId}&RegionId=${regionId}`
        const cardSwitchHtml = <div className="sixSigmaButton">
                <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}/>
                <SixSigmaLimitSettingCard onChange={this.getChangeCpPpLimitValue.bind(this)} sixSigmaSpec={spec} sixSigmaReject={reject} />
            {/*<Checkbox style={{display: 'inline-block',marginLeft: '8px'}} checked={isLabel} onChange={this.handleIsShowBarLabelChange.bind(this)}>{lang.showLabel}</Checkbox>*/}
        </div>;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        const options = [{ label: 'X', value: 'x' },{ label: 'Y', value: 'y' },{ label: 'Z', value: 'z' }];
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
                            <RadioGroup defaultValue="Cp" onChange={this.handleReportIndexesChanged.bind(this)}
                                        value={reportStatType}>
                                <RadioButton key="cp" value='Cp'>CP</RadioButton>
                                <RadioButton key="cpk" value='Cpk'>CPK</RadioButton>
                                <RadioButton key="pp" value='Pp'>PP</RadioButton>
                                <RadioButton key="ppk" value='Ppk'>PPK</RadioButton>
                            </RadioGroup>
                        </div>
                    </Card>
                    <Card title={lang.directionSelect}>
                        <div className='v-form-center'>
                            <CheckboxGroup options={options} value={directionSelected} onChange={this.handleDirectionCheckedChanged.bind(this)}>

                            </CheckboxGroup>
                        </div>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardSwitchHtml} extra={cardButtonHtml}>
                        <CpPpReportChart chartData={reportChartData} subChartData={subChartData} animation={false} chartSet={chartSet}/>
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
                subTimeFrom: data.subTimeFrom,
                subTimeTo: data.subTimeTo,
                statisticPeriodType: data.statisticPeriodType || 1,
                stackedBarDisplayType: data.stackedBarDisplayType || '1'
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        this.handleQueryClick();
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            let options = this._handleQuery();
            this.requestListCpPpReport(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getChangeCpPpLimitValue(values){
        this.setState({
            spec: values.sixSigmaSpec,
            reject : values.sixSigmaReject
        });
    }

    handleIsShowBarLabelChange(e){
        this.setState({
            isLabel: e.target.checked
        });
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
            subTimeFrom: data.subTimeFrom,
            subTimeTo: data.subTimeTo,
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
        const {timeFrom,timeTo,subTimeFrom,subTimeTo,statisticPeriodType,reportDurationType,stackedBarDisplayType} = this.state;
        let data = {
            reportDurationType: reportDurationType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo,
            statisticPeriodType: statisticPeriodType,
            stackedBarDisplayType: stackedBarDisplayType
        };
        webtop.setLocalStorageItem('cpPpPage',JSON.stringify(data));
        let options = this._handleQuery();
        this.requestListCpPpReport(options);
    }

    requestListCpPpReport(options)
    {
        const {subTimeFrom,subTimeTo,statisticPeriodType,reportDurationType} = this.state;
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        if(!options.timeFrom || !options.timeTo){
            return;
        }
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false,
                    reportChartData: body.rangeStatistics
                });
                if(reportDurationType == 16){
                    this.setState({
                        subChartsData:null
                    });
                }
            }
        }).then(() => {
            if(reportDurationType != 16){
                let periodType = 2;
                if(reportDurationType == 2){
                    periodType = 1;
                }
                const subOptions = Object.assign({},options,{timeFrom: subTimeFrom,timeTo:subTimeTo,periodType: periodType});
                this.requestSubListCpPpReport(subOptions);
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }

    requestSubListCpPpReport(options)
    {
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    isLoading : false,
                    subChartData: body.rangeStatistics
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }

    _handleQuery() {
        const {partId,regionId} = this.props.params;
        if(!partId){
            const {lang} = this.props;
            message.error(lang.noSelectedPart);
            return;
        }
        const {timeFrom,timeTo,reportStatType,directionSelected,statisticPeriodType,reportDurationType,
            spec,reject} = this.state;
        const rangeName = reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType;
        const ranges = [{
            name: spec + `>${rangeName}`,
            lower: null,
            includeLower: false,
            upper: spec,
            includeUpper: false,
        },{
            name: reject + `>${rangeName}≥` + spec,
            lower: spec || 0,
            includeLower: true,
            upper: reject || 0,
            includeUpper: false,
        },{
            name: `${rangeName}≥` + reject,
            lower: reject || 0,
            includeLower: true,
            upper:  null,
            includeUpper: false,
        }];
        let periodType = reportDurationType;
        if(reportDurationType == 16){
            periodType = statisticPeriodType;
        }
        let options = {
            periodType: periodType,
            functionName: reportStatType,
            ranges: ranges,
            dimensionCategories: directionSelected,
            timeFrom : timeFrom,
            timeTo : timeTo,
            regionId: regionId,
            modelId: partId,
        };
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