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
            formatter: {
                timeFrom: undefined,
                timeTo: undefined,
                showType: 1,
                showFormatter: 'showNumber'
            },
            chartsData: null,
            subChartsData: null
        }
    }

    render(){
        let {lang} = this.props;
        let {chartsData,subChartsData,statisticPeriodType,formatter} = this.state;
        let showFormatter = '',showType = statisticPeriodType;

        if(formatter){
            if(statisticPeriodType == 16 || statisticPeriodType == 'any'){
                showType = formatter.showType;
            }
            showFormatter = formatter.showFormatter;
        }
        return (
            <div className='v-chart-container'>
                <div className='v-left-form'>
                    <Card title={lang.reportTimeTypeSelect}>
                        <ReportTimeTypeForm lang={lang} data={statisticPeriodType} onChange={this.getReportTimeTypeForm.bind(this)}/>
                    </Card>
                    <Card title={lang.timeAndShowFormatter}>
                        <TimeAndShowFormatterForm type={statisticPeriodType} data={formatter} lang={lang} onChange={this.getTimeAndShowFormatterFormData.bind(this)}/>
                    </Card>
                    <Row style={{marginTop: '10px'}} type='flex' justify='center'>
                        <Col>
                            <Button type="primary" onClick={this.getSixSigmasData.bind(this)}>{lang.query}</Button>
                        </Col>
                    </Row>
                </div>
                <div className='v-right-chart'>
                    <Card>
                        <SixSigmaChart lang={lang} data={chartsData} subData={subChartsData} showFormatter={showFormatter} showType={showType} statisticPeriodType={statisticPeriodType}/>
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
                formatter: data.formatter
            });
        }
    }

    componentDidMount(){
        this.getSixSigmasData();
    }

    componentDidUpdate(nextProps,nextState){
        let isUpdate = nextProps.params.partId != this.props.params.partId;
        if(isUpdate){
            this.getSixSigmasData();
        }
    }

    componentWillReceiveProps(nextProps){
        let {partId}  = nextProps.params;
        if(!partId){
            return;
        }
        const {models} = nextProps;
        let model = models.getById(partId);
        if(!model){
            return;
        }
        let features = model.get('features');
        if(!features){
            this.props.getModelDetailRequest({modelId:partId});
        }
    }

    getReportTimeTypeForm(value){
        let {formatter} = this.state;
        this.setState({
            statisticPeriodType: value
        });
        let data = {
            statisticPeriodType: value,
            formatter: formatter
        };
        webtop.setLocalStorageItem('sixSigmaChartPage',JSON.stringify(data));
    }

    getTimeAndShowFormatterFormData(values){
        let {statisticPeriodType} = this.state;
        this.setState({
            formatter: values
        });
        let data = {
            statisticPeriodType: statisticPeriodType,
            formatter: values
        };
        webtop.setLocalStorageItem('sixSigmaChartPage',JSON.stringify(data));
    }

    getSixSigmasData(){
        let {partId}  = this.props.params;
        if(!partId){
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
            modelId: partId,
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
                this.getSubSixSigmasData(partId);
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