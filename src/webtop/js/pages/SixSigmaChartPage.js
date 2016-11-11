/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Row,Col,Button,Select,Form,Card,DatePicker,message} from 'antd';
import SixSigmaChart from '../components/SixSigmaChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import ShowFormatterCard from '../components/ShowFormatterCard';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import * as sixSigmaApi from '../apis/sixSigmaApi';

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
            showFormatter: 'number',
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
        const cardSwitchHtml = <div className="sixSigmaButton"><ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)}></ShowFormatterCard>
        <SixSigmaLimitSettingCard onChange={this.getChangeValue.bind(this)} sixSigmaSpec={sixSigmaSpec} sixSigmaReject={sixSigmaReject} ></SixSigmaLimitSettingCard></div>;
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
            this.getSixSigmasData(this.state);
        }
    }

    componentDidUpdate(nextProps,nextState){
        let isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.getSixSigmasData(nextState);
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
        this.getSixSigmasData(this.state);
    }

    getSixSigmasData(nowState){
        if (this.state.isLoading) {return false;}
        let {partId}  = this.props.params;
        if(!partId){
            return;
        }
        this.setState({
            isLoading : true
        });
        let {showType,statisticPeriodType,timeFrom,timeTo,sixSigmaSpec,sixSigmaReject} = nowState;
        let type = statisticPeriodType;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            type = showType;
        }
        let options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId,
            //regionId: 1,
            //dimensionCodes: '',
            statisticPeriodType: type,
            sixSigmaSpec : sixSigmaSpec,
            sixSigmaReject : sixSigmaReject
        };
        sixSigmaApi.getSixSigmasData(options).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    chartsData: body.series,
                    isLoading : false
                });
                if(statisticPeriodType == 16){
                    this.setState({
                        subChartsData:null
                    });
                }
            }
        }).then(() => {
            if(statisticPeriodType != 16 || timeFrom == timeTo){
                this.getSubSixSigmasData(partId,nowState);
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
        let {subTimeFrom,subTimeTo,sixSigmaSpec,sixSigmaReject} = this.state;
        let {statisticPeriodType,timeFrom,timeTo} = nowState;
        let subType = 2;
        if(statisticPeriodType == 2 || statisticPeriodType == 'daily' || timeFrom == timeTo){
            subType = 1;
        }
        let subOptions = {
            timeFrom: subTimeFrom,
            timeTo: subTimeTo,
            modelId: modelId,
            statisticPeriodType: subType,
            sixSigmaSpec : sixSigmaSpec,
            sixSigmaReject : sixSigmaReject
        };
        sixSigmaApi.getSixSigmasData(subOptions).then(({response,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    subChartsData: body.series,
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
        'dimensions',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});