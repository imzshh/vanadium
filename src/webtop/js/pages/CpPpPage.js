/**
 * Created by jianglei on 2016/4/5.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CpPpReportChart from '../components/CpPpReportChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';
import LoadingControl from 'LoadingControl';

import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

import {
    Button,
    Radio,
    Checkbox,
    Card,
    message
} from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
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
        const {lang,params} = this.props;
        const {reportDurationType, reportStatType, stackedBarDisplayType, timeFrom, timeTo, statisticPeriodType, reportChartData,
            directionSelected, isLabel, subChartData, spec, reject, isLoading} = this.state;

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
            statisticPeriodType: reportDurationType,
            showType: reportDurationType == 16 ? statisticPeriodType : reportDurationType,
            spec,
            reject,
        };

        const {regionId,partId} = params || {};
        const exportUrl =`/export/CpPpExport?TimeFrom=${timeFrom}&timeTo=${timeTo}&StatisticPeriodType=${statisticPeriodType}&ReportDurationType=${reportDurationType}&StackedBarDisplayType=${stackedBarDisplayType}&ReportStatType=${reportStatType}&DirectionSelected=${directionSelected}&RegionId=${regionId}&PartId=${partId}&RegionId=${regionId}`
        const cardSwitchHtml = <div className="sixSigmaButton">
                <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}/>
                <SixSigmaLimitSettingCard onChange={this.getChangeCpPpLimitValue.bind(this)} sixSigmaSpec={spec} sixSigmaReject={reject} />
        </div>;
        const options = [{ label: 'X', value: 'x' },{ label: 'Y', value: 'y' },{ label: 'Z', value: 'z' }];

        return (
            <div>
                <div className='v-left-form'>
                    <Card title={lang.reportType}>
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
                            <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleQueryClick.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <LoadingControl isLoading={isLoading}/>
                    {
                        !isLoading && <Card title={cardSwitchHtml} extra={<a href={exportUrl}>{lang.export}</a>}>
                            <CpPpReportChart chartData={reportChartData} subChartData={subChartData} animation={false} chartSet={chartSet}/>
                        </Card>
                    }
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
        this.requestListCpPpReport();
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.requestListCpPpReport();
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
        const {reportDurationType,statisticPeriodType} = this.state;
        this.setState({
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            subTimeFrom: data.subTimeFrom,
            subTimeTo: data.subTimeTo,
            statisticPeriodType: reportDurationType != 16 ? statisticPeriodType : data.showType
        });
    }

    handleReportIndexesChanged(e) {
        this.setState({
            reportStatType: e.target.value
        });
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({
            directionSelected: checkedKeys
        });
    }

    handleQueryClick() {
        const {timeFrom, timeTo, subTimeFrom, subTimeTo, statisticPeriodType, reportDurationType, stackedBarDisplayType} = this.state;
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
        this.requestListCpPpReport();
    }

    requestListCpPpReport() {
        const {reportDurationType,isLoading} = this.state;
        if(isLoading){
            return;
        }
        const options = this._handleQuery();
        options && this.setState({
            isLoading : true
        },() => {
            dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    const updateStateData = {
                        reportChartData: body.rangeStatistics
                    };
                    if(reportDurationType == 16){
                        updateStateData.isLoading = false;
                        updateStateData.subChartData = null;
                    }
                    this.setState(updateStateData);
                }
            }).then(() => {
                if(reportDurationType != 16){
                    this.requestSubListCpPpReport();
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    this.setState({isLoading : false});
                    this.props.setError(err);
                }
            });
        });
    }

    requestSubListCpPpReport() {
        const options = this._handleQuery('sub');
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
                this.props.setError(err);
            }
        });
    }

    _handleQuery(level) {
        const {lang} = this.props;
        const {partId,regionId} = this.props.params;
        if(!partId){
            message.error(lang.noSelectedPart);
            return;
        }
        const {timeFrom, timeTo, reportStatType, directionSelected, statisticPeriodType, reportDurationType,
            spec, reject, subTimeFrom, subTimeTo} = this.state;
        if(!timeFrom || !timeTo){
            message.error(lang.noSettingTime);
            return;
        }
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
            regionId: regionId && parseInt(regionId,10),
            modelId: partId && parseInt(partId,10),
            includeTimeTo: true
        };
        if(level == 'sub'){
            options.periodType = reportDurationType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: CpPpPage,
    stateProps: [
        'lang',
    ],
    actionProps: [
        'setError'
    ]
});