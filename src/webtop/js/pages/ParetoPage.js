/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import * as typeUtility from '../utilities/typeUtility';
import ParetoChart from '../components/ParetoChart';
import  SamplesSettingCard from  '../components/SamplesSettingCard';
import  StatisticTypeSettingCard from  '../components/StatisticTypeSettingCard';
import ExportAction from '../actions/exportActions';
import * as paretoApi from '../apis/paretoApi';
import * as userSettingApi from '../apis/userSettingApi';

import {
    Row,
    Col,
    Card,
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
    Select,
    message,
    Modal,
} from 'antd';

const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

class ParetoPage extends Component {

    constructor() {
        super();
        this.state = {
            sampleFormData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
                isLoading : false
            },
            chartType: 'Average',
            displayLine: 5,
            avgLine:0.2,
            rangeLine: 0.2,
            sigmaLine: 0.2,
            sixSigmaLine: 1.33,
            cpLine: 3,
            cpkLine: 3,
            specLine: 0,
            orderByDesc: true,
            paretoItems: null
        };
    }

    render() {
        const {lang} = this.props;
        const {sampleFormData, chartType,orderByDesc,displayLine,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = this.state;
        let data = {
            chartType: chartType,
            orderByDesc: orderByDesc
        };
        let baseLine = '';
        if(chartType == 'Average'){
            baseLine = avgLine;
        }else if(chartType == 'Range'){
            baseLine = rangeLine;
        }else if(chartType == 'Sigma'){
            baseLine = sigmaLine;
        }else if(chartType == 'SixSigma'){
            baseLine = sixSigmaLine;
        }else if(chartType == 'CP' || chartType == 'PP'){
            baseLine = cpLine;
        }else if(chartType == 'CPK' || chartType == 'PPK'){
            baseLine = cpkLine;
        }else if(chartType == 'SPEC'){
            baseLine = specLine;
        }
        const layoutFormat = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 ,offset: 1}
        };
        let paretoSetting = {
            avgLine: avgLine,
            rangeLine: rangeLine,
            sigmaLine: sigmaLine,
            sixSigmaLine: sixSigmaLine,
            cpLine: cpLine,
            cpkLine: cpkLine,
            specLine: specLine,
            displayLine: displayLine
        };
        let regionId = this.props.params["regionId"] ? this.props.params["regionId"] : 0;
        let partId = this.props.params["partId"] ? this.props.params["partId"] : 0;
        let baseLineHtml = <Form.Item label={lang.baseLine} {...layoutFormat}>
                                <InputNumber value={baseLine} step={0.01} onChange={this.handleBaseLineChange.bind(this)}/>
                            </Form.Item>;
        const exportUrl =`/export/ParetoExport?Limit=${sampleFormData.limit}&MeasuredAtFrom=${sampleFormData.timeFrom}&MeasuredAtTo=${sampleFormData.timeTo}&Codes=${sampleFormData.codes}&RegionId=${regionId}&ModelId=${partId}&OrderByDesc=${orderByDesc}&SigmaLine=${sigmaLine}&SixSigmaLine=${sixSigmaLine}&CpLine=${cpLine}&CpkLine=${cpkLine}&Displayline=${displayLine}&AvgLine=${avgLine}&RangeLine=${rangeLine}&CalcModel=${chartType}`;
        const cardButtonHtml = <a href={exportUrl}>{lang.export}</a>;
        return <div>
                <div className='v-left-form'>
                    <SamplesSettingCard data={sampleFormData} onChange={this.getSamplesSettingFormData.bind(this)}></SamplesSettingCard>
                    <StatisticTypeSettingCard data={data} onChange={this.getStatisticTypeValue.bind(this)}></StatisticTypeSettingCard>
                    <Card title={lang.baseLine}>
                        <Form horizontal>
                            <Form.Item label={lang.verticalLine} {...layoutFormat}>
                                <InputNumber value={displayLine} onChange={this.handleDisplayLineChange.bind(this)}/><span className="paretoPageInputNumber">%</span>
                            </Form.Item>
                            
                            {baseLineHtml}
                        </Form>
                    </Card>
                    <Card title={lang.orderMode}>
                        <div className="v-form-center">
                            <RadioGroup value={orderByDesc} onChange={this.getSortTypeValue.bind(this)}>
                                <RadioButton key="asc" value={false}>{lang.asc}</RadioButton>
                                <RadioButton key="desc" value={true}>{lang.desc}</RadioButton>
                            </RadioGroup>
                        </div>
                    </Card>
                    <div className='v-btn'>
                        <div className="v-query-btn">
                            <Button type="primary" loading={this.state.isLoading} onClick={this.handleQueryParetoData.bind(this)}>{lang.query}</Button>
                        </div>
                    </div>
                </div>

                <div className='v-right-chart'>
                    <Card title={<div></div>} extra={cardButtonHtml}>
                        <ParetoChart paretoItems={this.state.paretoItems} chartType={data.chartType} isSpin={true}
                                     paretoSetting={paretoSetting} lang={lang} animation={false}
                                     orderByDesc={data.orderByDesc}></ParetoChart>
                    </Card>
                </div>
        </div>
    }

    componentWillMount(){
        let sampleFormData = webtop.getLocalStorageItem('sampleSetting');
        let data = webtop.getLocalStorageItem('paretoPage');
        if(sampleFormData){
            sampleFormData = webtop.jsonParse(sampleFormData);
            this.setState({
                sampleFormData: sampleFormData
            });
        }
        if(data){
            data = webtop.jsonParse(data);
            this.setState({
                chartType: data.chartType,
                orderByDesc: data.orderByDesc,
                avgLine: data.avgLine || 1,
                rangeLine: data.rangeLine || 2,
                sigmaLine: data.sigmaLine || 0.2,
                sixSigmaLine: data.sixSigmaLine || 1.33,
                cpLine: data.cpLine || 3,
                cpkLine: data.cpkLine || 3,
                specLine: data.specLine || 0,
                displayLine: data.displayLine || 5
            });
        }
    }

    componentDidMount(){
        this.isMountedFlag = true;
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getParetoData(options);
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleDisplayLineChange(value){
       this.setState({
           displayLine: value
       });
    }

    handleBaseLineChange(value){
        const {chartType} = this.state;
        if(chartType == 'Average'){
            this.setState({
                avgLine: value
            });
        }else if(chartType == 'Range'){
            this.setState({
                rangeLine: value
            });
        }else if(chartType == 'Sigma'){
            this.setState({
                sigmaLine: value
            });
        }else if(chartType == 'SixSigma'){
            this.setState({
                sixSigmaLine: value
            });
        }else if(chartType == 'CP' || chartType == 'PP'){
            this.setState({
                cpLine: value
            });
        }else if(chartType == 'CPK' || chartType == 'PPK'){
            this.setState({
                cpkLine: value
            });
        }else if(chartType == 'SPEC'){
            this.setState({
                specLine: value
            });
        }
    }

    getSamplesSettingFormData(values){
        this.setState({
            sampleFormData: values
        });
        webtop.setLocalStorageItem('sampleSetting',JSON.stringify(values));
    }
    getStatisticTypeValue(e) {
        this.setState({
            chartType: e.target.value
        });
    }

    getSortTypeValue(e) {
        this.setState({
            orderByDesc: e.target.value
        });
    }

    handleQueryParetoData() {
        const {chartType,orderByDesc,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine,displayLine} = this.state;
        let data = {
            chartType: chartType,
            orderByDesc: orderByDesc,
            avgLine: avgLine == undefined ? 1 : avgLine,
            rangeLine: rangeLine == undefined ? 2 : rangeLine,
            sigmaLine: sigmaLine == undefined ? 0.2 : sigmaLine,
            sixSigmaLine: sixSigmaLine == undefined ? 1.33 : sixSigmaLine,
            cpLine: cpLine == undefined ? 3 : cpLine,
            cpkLine: cpkLine == undefined ? 3 : cpkLine,
            specLine: specLine == undefined ? 0 : specLine,
            displayLine: displayLine == undefined ? 5 : displayLine
        };
        this.saveUserSettingData(data);
        webtop.setLocalStorageItem('paretoPage',JSON.stringify(data));
        let options = this.setRequestAgrs(this.props,this.state);
        if(options){
            this.getParetoData(options);
        }
        
        
    }
    
    saveUserSettingData(data){
        let options = [];
        options.push({name: 'avgLine', value: data.avgLine});
        options.push({name: 'rangeLine', value: data.rangeLine});
        options.push({name: 'sigmaLine', value: data.sigmaLine});
        options.push({name: 'sixSigmaLine', value: data.sixSigmaLine});
        options.push({name: 'cpLine', value: data.cpLine});
        options.push({name: 'cpkLine', value: data.cpkLine});
        options.push({name: 'displayLine', value: data.displayLine});
        options.push({name: 'specLine', value: data.specLine});
        userSettingApi.saveUserSettings({userSettings: options}).then(()=> {
        
        }).catch(err => {
            this.props.setError(err);
        });
    }

    getParetoData(options){
        if (this.state.isLoading) {return false;}
        this.setState({isLoading : true});
        paretoApi.getParetoReport(options).then(({response, body}) => {
            if(this.isMountedFlag){
                this.setState({
                    paretoItems: body.paretoItems,
                    isLoading : false
                });
            }
        }).catch(err => {
            this.props.setError(err);
            if(this.isMountedFlag){
                this.setState({isLoading : true});
            }
            this.setState({
                    isLoading : false
                });
        });
    }

    setRequestAgrs(nowProps,nowState) {
        const {partId} = nowProps.params;
        const {lang} = nowProps;
        if(!partId){
            message.error(lang.noSelectedPart);
            return;
        }
        const {sampleFormData} = this.state;
        const {chartType,orderByDesc,displayLine,avgLine,rangeLine,sigmaLine,sixSigmaLine,cpLine,cpkLine,specLine} = nowState;
        const options = {
            timeFrom: sampleFormData.timeFrom,
            timeTo: sampleFormData.timeTo,
            codes: sampleFormData.codes,
            limit: sampleFormData.limit,
            orderByDesc: orderByDesc,
            statType: chartType,
            displayLine: displayLine,
            modelId: partId,
            avgLine: avgLine,
            rangeLine: rangeLine,
            sigmaLine: sigmaLine,
            sixSigmaLine: sixSigmaLine,
            cpLine: cpLine,
            cpkLine: cpkLine,
            specLine: specLine
        };
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: ParetoPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions'
    ],
    actionProps: [
        'setError',
        'changeAppState',
        'clearError'
    ]
});
