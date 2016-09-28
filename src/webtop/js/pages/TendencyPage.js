import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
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
import * as tendencyApi from '../apis/tendencyMetricsApi';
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
            isLoading : false
        };
        this.isMountedFlag = true;
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData,tendencyMetrics} = this.state;
        let statistics = [];
        if(tendencyMetrics.dimensions){
            statistics = this.trimStatisticsData(tendencyMetrics.dimensions);
        }
        const switchHtml = <Form inline>
            <FormItem label={<span>{lang.chartType}：</span>}>
                <RadioGroup value={this.state.chartType}
                            onChange={this.handleChartTypeChanged.bind(this)}>
                    <RadioButton key="line" value='line'>{lang.line}</RadioButton>
                    <RadioButton key="bar" value='bar'>{lang.bar}</RadioButton>
                </RadioGroup>
            </FormItem>
            <FormItem label={<span>{lang.showValue}：</span>}>
                <RadioGroup value={this.state.valueType}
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
        const exportUrl =`/export/TendencyExport?PartId=${partId}&PointId=${pointId}&Codes=${sampleFormData.codes}&Limit=${sampleFormData.limit}&timeFrom=${sampleFormData.timeFrom}&timeTo=${sampleFormData.timeTo}`;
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
                        <TendencyMetricChart
                            metricSet={tendencyMetrics} chartType={this.state.chartType} valueType={this.state.valueType}
                            lang={lang} animation={false}
                            isShowNullValue={this.state.isShowNullValue}></TendencyMetricChart>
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
        let options = this.setRequestArgs(this.props);
        if(options){
            this.requestListTendencyMetrics(options);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const isUpdate = nextProps.params.partId != this.props.params.partId ||
            nextProps.params.regionId != this.props.params.regionId ||
            nextProps.params.pointId != this.props.params.pointId;
        if(isUpdate){
            let options = this.setRequestArgs(nextProps);
            if(options){
                this.requestListTendencyMetrics(options);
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
        let options = this.setRequestArgs(this.props);
        if(options){
            ExportAction('tendencyReport', options);
        }else{
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
    }

    handleQuery() {
        let options = this.setRequestArgs(this.props);
        this.requestListTendencyMetrics(options);
    }

    requestListTendencyMetrics(options){
        if(!options){
            const {lang} = this.props;
            message.error(lang.noPointSelect);
        }
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        tendencyApi.listTendencyMetrics(options).then(({request,body}) => {
            if(this.isMountedFlag){
                this.setState({
                    tendencyMetrics: body.metricSet,
                    isLoading : false
                });
            }
        }).catch(err => {
            if(this.isMountedFlag){
                this.setState({isLoading : false});
            }
        });
    }

    setRequestArgs(nowProps){
        const {pointId} = nowProps.params;
        let options = null;
        if(pointId){
            const {sampleFormData} = this.state;
            options = {
                timeFrom: sampleFormData.timeFrom,
                timeTo: sampleFormData.timeTo,
                codes: sampleFormData.codes,
                limit: sampleFormData.limit,
                dimensionIds: [pointId],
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
    actionProps: []
});
