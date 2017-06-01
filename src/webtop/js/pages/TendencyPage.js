import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import {Row,Col,Radio,Form,Checkbox,Card,Button,Table,message} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const FormItem = Form.Item;

import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';
import SamplesSettingCard from  '../components/SamplesSettingCard';
import ExportAction from '../actions/exportActions';
import * as activityApi from '../apis/activityApi';
import * as metricSetApi from '../apis/metricSetApi';
class TendencyPage extends Component {

    constructor() {
        super();
        this.state = {
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            isShowCodeModal: false,
            sampleVisible: false,
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50
            },
            tendencyMetrics: {},
            dimensionActivities: null,
            isLoading : false
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData,tendencyMetrics,chartType,valueType,isShowNullValue,dimensionActivities} = this.state;
        let statistics = [];
        if(tendencyMetrics.dimensions){
            statistics = this.trimStatisticsData(tendencyMetrics.dimensions);
        }
        const chartSet = {
            chartType: chartType,
            valueType: valueType,
            isShowNullValue: isShowNullValue
        };
        const switchHtml = <Form inline>
            <FormItem>
                <span style={{fontSize: "12px"}}>{lang.chartType}: </span>
                <RadioGroup value={this.state.chartType} size="default"
                            onChange={this.handleChartTypeChanged.bind(this)}>
                    <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                    <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                </RadioGroup>
            </FormItem>
            <FormItem>
                <span style={{fontSize: "12px"}}>{lang.showValue}: </span>
                <RadioGroup value={this.state.valueType} size="default"
                            onChange={this.handleValueTypeChanged.bind(this)}>
                    <RadioButton key="a" value='deviation'>{lang.deviation}</RadioButton>
                    <RadioButton key="b" value='measured'>{lang.measured}</RadioButton>
                </RadioGroup>
            </FormItem>
            <FormItem>
                <Checkbox defaultChecked={this.state.isShowNullValue}
                          onChange={this.handleShowNullValueChanged.bind(this)}>{lang.isShowNullValue}</Checkbox>
            </FormItem>
        </Form>;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let pointId = this.props.params["pointId"] ? this.props.params["pointId"] : 0;
        const exportUrl =`/export/dimensionTendency?modelId=${partId}&dimensionId=${pointId}&Codes=${sampleFormData.codes}&limit=${sampleFormData.limit}&timeFrom=${sampleFormData.timeFrom}&timeTo=${sampleFormData.timeTo}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return (
            <div>
                <div className='v-points-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>
                <div className='v-points-chart-content'>
                    <Card title={switchHtml} extra={cardButtonHtml}>
                        <TendencyMetricChart activities={dimensionActivities} chartData={tendencyMetrics} chartSet={chartSet} animation={false}/>
                    </Card>
                    <TendencyMetricGrid
                        statistics={statistics} valueType={this.state.valueType}
                        lang={lang}></TendencyMetricGrid>
                </div>
            </div>
        )
    }

    componentWillMount(){
        let data = webtop.getLocalStorageItem('sampleSetting');
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                sampleFormData: data
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let options = this.setRequestArgs();
        if(options){
            this.listMetricsRequest(options);
        }
    }

    componentDidUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            let options = this.setRequestArgs();
            if(options){
                this.listMetricsRequest(options);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    trimStatisticsData(dimensions){
        let statistics = [];
        if(dimensions){
            dimensions.forEach(dimension => {
                let statistic = dimension.statistic,key;
                let obj = {
                    key: dimension.id,
                    name: dimension.name
                };
                for(key in statistic){
                    let value = (statistic[''+ key]).toFixed(2);
                    if(key == 'percentageInSpec'){
                        value = value + '%';
                    }else if(key == 'amount'){
                        value = statistic[''+ key];
                    }
                    obj[''+ key] = value;
                }
                statistics.push(obj);
            });
        }
        return statistics;
    }

    handleExportPdf() {
        let options = this.setRequestArgs();
        if(options){
            ExportAction('tendencyReport', options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    handleQuery() {
        let options = this.setRequestArgs();
        this.listMetricsRequest(options);
    }

    listMetricsRequest(options){
        const {lang,setError} = this.props;
        if(!options){
            message.error(lang.noPointSelect);
        }
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        let metricSet = null;
        metricSetApi.getDimensionMetricSet(options).then(({request,body}) => {
            if(this.isMountedFlag){
                metricSet = body.metricSet;
            }
        }).then(() => {
            this.listDimensionActivitiesRequest(metricSet);
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
                this.setState({isLoading : false});
            }
        });
    }

    listDimensionActivitiesRequest(metricSet){
        const {setError} = this.props;
        const {pointId} = this.props.params;
        const {dimensions} = metricSet || {};
        let timeFrom = '',timeTo = '';
        if(dimensions && dimensions[0]){
            const {metrics} = dimensions[0];
            if(metrics && metrics.length){
                const firstMetrics = metrics[0];
                if(firstMetrics.time){
                    timeFrom = DateTime.parse(firstMetrics.time).toString();
                }
                const lastMetrics = metrics[metrics.length - 1];
                if(lastMetrics.time){
                    timeTo = DateTime.parse(lastMetrics.time).toString();
                }
            }
        }
        const options = {
            dimensionId: pointId,
            timeFrom: timeFrom,
            timeTo: timeTo,
            orderBy: 'occurredAt'
        };
        activityApi.listDimensionActivities(options).then(({response,body}) => {
            if(this.isMountedFlag) {
                this.setState({
                    tendencyMetrics: metricSet,
                    dimensionActivities: body.activities,
                    isLoading: false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                setError(err);
                this.setState({isLoading : false});
            }
        });
    }

    setRequestArgs(){
        const {pointId} = this.props.params;
        let options = null;
        if(pointId){
            const {sampleFormData} = this.state;
            options = {
                timeFrom: sampleFormData.timeFrom,
                timeTo: sampleFormData.timeTo,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit,
                dimensionIds: [parseInt(pointId,10)],
                includeDimensionStatistic: true
            };
        }
        return options;
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleValueTypeChanged(e) {
        this.setState({valueType: e.target.value});
    }

    handleShowNullValueChanged(e) {
        this.setState({isShowNullValue: e.target.checked});
    }
}

export default reduxUtility.connectComponent({
    component: TendencyPage,
    stateProps: [
        'lang',
     ],
    actionProps: [
        'setError'
    ]
});
