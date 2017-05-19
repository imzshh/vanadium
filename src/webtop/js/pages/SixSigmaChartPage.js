/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Button,Card} from 'antd';
import SixSigmaChart from '../components/SixSigmaChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import ShowFormatterCard from '../components/ShowFormatterCard';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

class SixSigmaChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            statisticPeriodType: 2,
            timeFrom: undefined,
            timeTo: undefined,
            subTimeFrom: undefined,
            subTimeTo: undefined,
            showType: 1,
            showFormatter: 'percentage',
            chartsData: [],
            subChartsData: [],
            isLoading : false,
            sixSigmaSpec : 3,
            sixSigmaReject : 4
        };
    }

    render(){
        let {lang} = this.props;
        let {chartsData,subChartsData,statisticPeriodType,timeFrom,timeTo,showType,showFormatter,sixSigmaSpec,sixSigmaReject,subTimeFrom,subTimeTo} = this.state;
        let type = statisticPeriodType;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            type = showType;
        }
        let formatter = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType
        };
        const chartSet = {
            showFormatter: showFormatter,
            showType: type,
            statisticPeriodType: statisticPeriodType,
            sixSigmaSpec: sixSigmaSpec,
            sixSigmaReject: sixSigmaReject
        };
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        const exportUrl =`/export/SixSigmaChartExport?PartId=${partId}&statisticPeriodType=${statisticPeriodType}&showType=${showType}&SubTimeTo=${subTimeTo}&SubTimeFrom=${subTimeFrom}&timeTo=${timeTo}&Timefrom=${timeFrom}&SixSigmaSpec=${sixSigmaSpec}&SixSigmaReject=${sixSigmaReject}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        const cardSwitchHtml = <div className="sixSigmaButton"><ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}/>
        <SixSigmaLimitSettingCard onChange={this.getChangeValue.bind(this)} sixSigmaSpec={sixSigmaSpec} sixSigmaReject={sixSigmaReject}/></div>;
        return (
            <div>
            
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <div className="v-form-center">
                            <ReportTimeTypeForm lang={lang} data={statisticPeriodType} onChange={this.getReportTimeTypeForm.bind(this)}/>
                        </div>
                    </Card>
                    <Card title={lang.time}>
                        <TimeAndShowFormatterForm type={statisticPeriodType} data={formatter} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn" extra={cardButtonHtml}>
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-right-chart'>
                    <Card title={cardSwitchHtml} extra={cardButtonHtml}> 
                        <SixSigmaChart chartData={chartsData} subChartData={subChartsData} chartSet={chartSet} animation={false}/>
                    </Card>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sixSigmaChartPage');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                statisticPeriodType: data.statisticPeriodType,
                timeFrom: data.timeFrom || undefined,
                timeTo: data.timeTo,
                subTimeFrom: data.subTimeFrom,
                subTimeTo: data.subTimeTo,
                showType: data.showType,
                sixSigmaSpec: data.sixSigmaSpec || 3,
                sixSigmaReject: data.sixSigmaReject || 4,
                showFormatter: data.showFormatter,

            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        const {timeTo} = this.state;
        if(timeTo){
            this.getSixSigmasData();
        }
    }

    componentDidUpdate(nextProps,nextState){
        let isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.getSixSigmasData();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    getChangeValue(values){
        this.setState({
            sixSigmaSpec: values.sixSigmaSpec,
            sixSigmaReject : values.sixSigmaReject
        });
    }

    getShowFormatterValue(e){
        this.setState({
            showFormatter: e.target.value
        });
    }

    getReportTimeTypeForm(value){
        this.setState({
            statisticPeriodType: value
        });
    }

    getTimeAndShowFormatterFormData(values){
        this.setState({
            timeFrom: values.timeFrom,
            timeTo: values.timeTo,
            showType: values.showType,
            subTimeFrom: values.subTimeFrom,
            subTimeTo: values.subTimeTo
        });
    }

    handleQuery(){
        let {timeFrom,timeTo,subTimeFrom,subTimeTo,showType,statisticPeriodType,showFormatter,sixSigmaSpec,sixSigmaReject} = this.state;
        let data = {
            statisticPeriodType: statisticPeriodType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType,
            showFormatter: showFormatter,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo,
            sixSigmaSpec: sixSigmaSpec,
            sixSigmaReject: sixSigmaReject
        };
        webtop.setLocalStorageItem('sixSigmaChartPage',JSON.stringify(data));
        this.getSixSigmasData();
    }

    setRequestParams(level){
        let {partId,regionId}  = this.props.params;
        if(!partId){
            return;
        }
        let {showType,statisticPeriodType,timeFrom,timeTo,sixSigmaSpec,sixSigmaReject,subTimeFrom,subTimeTo} = this.state;
        const type = statisticPeriodType == 16 ? showType : statisticPeriodType;
        const ranges = [{
            name: sixSigmaSpec + '>6σ',
            lower: null,
            includeLower: false,
            upper: sixSigmaSpec,
            includeUpper: false,
        },{
            name: sixSigmaReject + ">6σ≥" + sixSigmaSpec,
            lower: sixSigmaSpec || 0,
            includeLower: true,
            upper: sixSigmaReject || 0,
            includeUpper: false,
        },{
            name: "6σ≥" + sixSigmaReject,
            lower: sixSigmaReject || 0,
            includeLower: true,
            upper:  null,
            includeUpper: false,
        }];
        let options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId,
            regionId: regionId,
            periodType: type,
            functionName: 'SixSigma',
            dimensionCategories: [],
            ranges: ranges
        };
        if(level == 'sub'){
            options.periodType = statisticPeriodType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }

    getSixSigmasData(){
        if (this.state.isLoading) {return false;}
        const {statisticPeriodType} = this.state;
        const options = this.setRequestParams();
        if(!options.timeFrom || !options.timeTo){
            return;
        }
        this.setState({
            isLoading : true
        });

        options.includeTimeTo = true;
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(options).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    chartsData: body.rangeStatistics,
                    isLoading : false
                });
                if(statisticPeriodType == 16){
                    this.setState({
                        subChartsData:null
                    });
                }
            }
        }).then(() => {
            if(statisticPeriodType != 16){
                this.getSubSixSigmasData();
            }
            this.setState({isLoading : false});
        }).catch(err => {
            this.setState({isLoading : false});
            this.props.setError(err);
        });
    }

    getSubSixSigmasData(modelId,nowState){
        if (this.state.isLoading) {return false;}
        this.setState({
            isLoading : true
        });
        const subOptions = this.setRequestParams('sub');
        subOptions.includeTimeTo = false;
        dimensionRangeStatisticsApi.listDimensionRangeStatistics(subOptions).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    subChartsData: body.rangeStatistics,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
            this.props.setError(err);
        });
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaChartPage,
    stateProps: [
        'appState',
        'lang',
        'regions',
        'dimensions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});