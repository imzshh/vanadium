import React, {Component, PropTypes} from 'react';
import echarts, {line, bar} from 'echarts';
import * as reduxUtility from '../utilities/reduxUtility';
import {Row,Col,Radio,Checkbox,Card,Button,Table,message} from 'antd';

const RadioGroup = Radio.Group;

import TendencyMetricChart from '../components/TendencyMetricsChart';
import TendencyMetricGrid from '../components/TendencyMetricsGrid';
import SamplesSettingModal from  '../components/SamplesSettingModal';
import ExportAction from '../actions/exportActions';

class TendencyPage extends Component {

    constructor() {
        super();
        this.state = {
            chartType: 'line',
            isShowNullValue: false,
            valueType: 'deviation',
            isShowCodeModal: false,
            sampleVisible: false,
            sampleFormData: null
        };
    }

    render() {
        const {tendencyMetrics, lang} = this.props;
        const {sampleVisible} = this.state;
        let metrics = [], statistics = [];
        if (tendencyMetrics && tendencyMetrics.length) {
            metrics = tendencyMetrics[0];
            statistics = tendencyMetrics[1];
        }

        return (
            <div className='v-points-chart'>
                    <div className='v-points-form'>
                        <Card title={lang.sampleSet} extra={<Button onClick={this.handleClick.bind(this)}>{lang.changeSamplesSetting}</Button>}>
                            <SamplesSettingModal title={lang.changeSamplesSetting} visible={sampleVisible} onQuery={this.getFormData.bind(this)} onDisplay={this.handleDisplaySampleModal.bind(this)}></SamplesSettingModal>
                        </Card>
                        <div className='v-btn'>
                            <Button type="primary" onClick={this.handleQuery.bind(this)}>{lang.query}</Button>
                            <Button onClick={this.handleExportPdf.bind(this)}>{lang.export}</Button>
                        </div>
                    </div>
                    <div className='v-points-right-content'>
                        <Row className='v-tendency-row'>
                            <Col span="6" offset='2'>
                                {lang.chartType}:
                                <RadioGroup value={this.state.chartType}
                                            onChange={this.handleChartTypeChanged.bind(this)}>
                                    <Radio key="line" value='line'>{lang.line}</Radio>
                                    <Radio key="bar" value='bar'>{lang.bar}</Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="6">
                                {lang.showValue}:
                                <RadioGroup value={this.state.valueType}
                                            onChange={this.handleValueTypeChanged.bind(this)}>
                                    <Radio key="a" value='deviation'>{lang.deviation}</Radio>
                                    <Radio key="b" value='measured'>{lang.measured}</Radio>
                                </RadioGroup>
                            </Col>
                            <Col span="6">
                                {lang.others}:
                                <label>
                                    <Checkbox defaultChecked={this.state.isShowNullValue}
                                              onChange={this.handleShowNullValueChanged.bind(this)}/> {lang.isShowNullValue}
                                </label>
                            </Col>
                        </Row>
                        <Card>
                            <TendencyMetricChart
                                metrics={metrics} chartType={this.state.chartType} valueType={this.state.valueType}
                                lang={lang}
                                isShowNullValue={this.state.isShowNullValue}></TendencyMetricChart>
                        </Card>
                        <TendencyMetricGrid
                            statistics={statistics} valueType={this.state.valueType}
                            lang={lang}></TendencyMetricGrid>
                    </div>
            </div>
        )
    }

    handleClick(){
        this.setState({
            sampleVisible: true
        });
    }

    getFormData(values){
        this.setState({
            sampleFormData: values
        });
    }

    handleExportPdf() {
        const {pointId} = this.props.params;
        if(!pointId || isNaN(parseInt(pointId))){
            const {lang} = this.props;
            this.props.setError(lang.noPointSelect);
            return;
        }
        const {sampleFormData} = this.state;
        let options = sampleFormData;
        options.dimensionId = pointId;
        ExportAction('tendencyReport', options);
    }

    handleQuery() {
        const {pointId} = this.props.params;
        if(pointId && !isNaN(parseInt(pointId))){
            const {sampleFormData} = this.state;
            let options = sampleFormData;
            options.dimensionId = pointId;
            this.props.listTendencyMetricsReqeuest(options);
        }else{
            const {lang} = this.props;
            this.props.setError(lang.noPointSelect);
        }
    }

    handleDisplaySampleModal(visible){
        this.setState({
            sampleVisible: visible
        });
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
        'tendencyMetrics'
    ],
    actionProps: [
        'listTendencyMetricsReqeuest'
    ]
});
