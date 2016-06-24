/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Button,Select,Form,Card,DatePicker,message} from 'antd';
import SixSigmaChart from '../components/SixSigmaChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';

import * as sixSigmaApi from '../apis/sixSigmaApi';

class SixSigmaChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            statisticPeriodType: '',
            formatter: null,
            chartsData: null,
            subChartsData: null
        }
    }

    render(){
        let {lang} = this.props;
        let {statisticPeriodType,chartsData,subChartsData,formatter} = this.state;
        let showFormatter = '',showType = statisticPeriodType;

        if(formatter){
            if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
                showType = formatter.showType;
            }
            showFormatter = formatter.showFormatter;
        }
        return (
            <div>
                <Row type="flex" justify="start">
                    <Col span="5">
                        <Card title={lang.reportTimeTypeSelect}>
                            <ReportTimeTypeForm lang={lang} onGetData={this.getReportTimeTypeForm.bind(this)}/>
                        </Card>
                        <Card title={lang.timeAndShowFormatter}>
                            <TimeAndShowFormatterForm type={statisticPeriodType} lang={lang} onGetData={this.getTimeAndShowFormatterFormData.bind(this)}/>
                        </Card>
                        <Row style={{marginTop: '10px'}}>
                            <Col span="12">
                                <Button type="primary" onClick={this.getSixSigmasData.bind(this)}>{lang.query}</Button>
                            </Col>
                        </Row>
                    </Col>
                    <Col span="17" offset="1">
                        <Card>
                            <SixSigmaChart lang={lang} data={chartsData} subData={subChartsData} showFormatter={showFormatter} showType={showType} statisticPeriodType={statisticPeriodType}/>
                        </Card>
                    </Col>
                </Row>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        let modelId = reduxUtility.getModelId(nextProps);
        if(!modelId){
            return;
        }
        const {models} = nextProps;
        let model = models.getById(modelId);
        let features = model.get('features');
        if(!features){
            this.props.getModelDetailRequest({modelId});
        }
    }

    getReportTimeTypeForm(data){
        this.setState({
            statisticPeriodType: data
        });
    }

    getTimeAndShowFormatterFormData(data){
        this.setState({
            formatter: data
        });
    }

    getSixSigmasData(){
        let modelId = reduxUtility.getModelId(this.props);
        if(!modelId){
            return;
        }
        let {formatter,statisticPeriodType} = this.state;
        if(!formatter){
            return;
        }
        let type = statisticPeriodType;
        if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
            type = formatter.showType;
        }
        let options = {
            timeFrom: formatter.timeFrom,
            timeTo: formatter.timeTo,
            modelId: modelId,
            //regionId: 1,
            //dimensionCodes: '',
            statisticPeriodType: type
        };
        sixSigmaApi.getSixSigmasData(options).then(({response,body}) => {
            this.setState({
                chartsData: body.series
            });
        }).then(() => {
            if(!(statisticPeriodType == 16 || statisticPeriodType == 'any')){
                this.getSubSixSigmasData(modelId);
            }else{
                this.setState({
                    subChartsData: null
                });
            }
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getSubSixSigmasData(modelId){
        let {formatter,statisticPeriodType} = this.state;
        let showType = 2;
        if(statisticPeriodType == 2 || statisticPeriodType == 'daily'){
            showType = 1;
        }
        let subOptions = {
            timeFrom: formatter.subTimeFrom,
            timeTo: formatter.subTimeTo,
            modelId: modelId,
            statisticPeriodType: showType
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