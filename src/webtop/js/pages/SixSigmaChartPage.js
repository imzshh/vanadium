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
            showFormatter: 'showNumber',
            chartsData: [],
            subChartsData: []
        }
    }

    render(){
        let {lang} = this.props;
        let {chartsData,subChartsData,statisticPeriodType,timeFrom,timeTo,showType,showFormatter} = this.state;
        let type = statisticPeriodType;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            type = showType;
        }
        let formatter = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType,
            showFormatter: showFormatter
        };
        return (
            <div>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <ReportTimeTypeForm lang={lang} data={statisticPeriodType} onChange={this.getReportTimeTypeForm.bind(this)}/>
                    </Card>
                    <Card title={lang.timeAndShowFormatter}>
                        <TimeAndShowFormatterForm type={statisticPeriodType} data={formatter} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Row style={{marginTop: '10px'}} type='flex' justify='center'>
                        <Col>
                            <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </Col>
                    </Row>
                </div>
                <div className='v-right-chart'>
                    <Card title={lang.sixSigmaReport}>
                        <SixSigmaChart lang={lang} data={chartsData} subData={subChartsData} showFormatter={showFormatter} showType={type}
                                       animation={false} statisticPeriodType={statisticPeriodType}/>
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
                showFormatter: data.showFormatter
            });
        }
    }

    componentDidMount(){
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

    getReportTimeTypeForm(value){
        let {timeFrom,timeTo,showType,subTimeFrom,subTimeTo,showFormatter} = this.state;
        this.setState({
            statisticPeriodType: value
        });
        let data = {
            statisticPeriodType: value,
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType,
            showFormatter: showFormatter,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo
        };
        webtop.setLocalStorageItem('sixSigmaChartPage',JSON.stringify(data));
    }

    getTimeAndShowFormatterFormData(values){
        let {statisticPeriodType} = this.state;
        this.setState({
            timeFrom: values.timeFrom,
            timeTo: values.timeTo,
            showType: values.showType,
            showFormatter: values.showFormatter,
            subTimeFrom: values.subTimeFrom,
            subTimeTo: values.subTimeTo
        });
        let data = {
            statisticPeriodType: statisticPeriodType,
            timeFrom: values.timeFrom,
            timeTo: values.timeTo,
            showType: values.showType,
            showFormatter: values.showFormatter,
            subTimeFrom: values.subTimeFrom,
            subTimeTo: values.subTimeTo
        };
        webtop.setLocalStorageItem('sixSigmaChartPage',JSON.stringify(data));
    }

    handleQuery(){
        this.getSixSigmasData(this.state);
    }

    getSixSigmasData(nowState){
        let {partId}  = this.props.params;
        if(!partId || isNaN(parseInt(partId))){
            return;
        }
        let {showType,statisticPeriodType,timeFrom,timeTo} = nowState;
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
            statisticPeriodType: type
        };
        sixSigmaApi.getSixSigmasData(options).then(({response,body}) => {
            this.setState({
                chartsData: body.series
            });
            if(statisticPeriodType == 16){
                this.setState({
                    subChartsData:null
                });
            }
        }).then(() => {
            if(statisticPeriodType != 16){
                this.getSubSixSigmasData(partId,nowState);
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSubSixSigmasData(modelId,nowState){
        let {subTimeFrom,subTimeTo} = this.state;
        let {statisticPeriodType} = nowState;
        let subType = 2;
        if(statisticPeriodType == 2 || statisticPeriodType == 'daily'){
            subType = 1;
        }
        let subOptions = {
            timeFrom: subTimeFrom,
            timeTo: subTimeTo,
            modelId: modelId,
            statisticPeriodType: subType
        };
        sixSigmaApi.getSixSigmasData(subOptions).then(({response,body}) => {
            this.setState({
                subChartsData: body.series
            });
        }).catch(err => {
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
        'features',
        'models'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});