/**
 * Created by benyue.liu on 2016/6/1.
 */
import React, { Component } from 'react';
import DateTime from '../utilities/DateTime';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import ModalControl from '../components/ModalControl';
import ControlChart from '../components/ControlChart';
import ControlChartSetBox from '../components/ControlChartSetBox';
import LoadingControl from 'LoadingControl';
import SamplesSettingCard from '../components/SamplesSettingCard';

import * as controlChartApi from '../apis/controlChartApi';

import { Modal, Table, Button, Card, message } from 'antd';

class ControlChartPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            sampleSettings: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            controlChartModes: 'Average-Range',
            subGroupCapacity: 5,
            controlCharts: [],
            visible: false,
            subGroup: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { controlCharts, subGroup, visible, sampleSettings, controlChartModes, subGroupCapacity, isLoading } = this.state;

        let dataSource = [];
        let sampleCount = '',
            value = '',
            subGroupCode = '';
        if (subGroup) {
            let metrics = subGroup.metrics;
            subGroupCode = subGroup.name;
            sampleCount = metrics.length;
            value = subGroup.value;
            metrics.forEach((item) => {
                const obj = {
                    key: item.cycleId,
                    time: item.time ? DateTime.parse(item.time).toString() : item.time,
                    code: item.cycle.code,
                    value: item.deviation,
                };
                dataSource.push(obj);
            });
        }

        const columns = [
            {
                title: lang.measuringValue,
                dataIndex: 'value',
                width: 80,
                key: 'value',
            },
            {
                title: lang.measuringTime,
                dataIndex: 'time',
                width: 120,
                key: 'time',
            },
            {
                title: lang.sampleCode,
                dataIndex: 'code',
                width: 100,
                key: 'code',
            },
        ];

        const { partId, pointId } = this.props.params;
        let chartSet = {
            modelId: partId,
            dimensionId: pointId,
            controlChartModes: controlChartModes,
            subGroupCapacity: subGroupCapacity,
        };
        if (sampleSettings) {
            chartSet = Object.assign({}, chartSet, sampleSettings);
        }

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <SamplesSettingCard data={sampleSettings} onChange={this.getSamplesSettingFormData.bind(this)} />
                    <Card title={lang.controlChartSet}>
                        <ControlChartSetBox onListeningForm={this.getChangeControlChartSetBoxValue.bind(this)} />
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.getControlChartsData.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        <ControlChart chartSet={chartSet} chartData={controlCharts} onDbClick={this.getChartPointMessage.bind(this)} animation={false} />
                    )}
                </div>

                <ModalControl
                    maskClosable={false}
                    title={<div style={{ height: 22 }}></div>}
                    footer={null}
                    visible={visible}
                    onCancel={this.handleCancelModal.bind(this)}
                >
                    <div className="v-control-chart-modal">
                        <ul>
                            <li>
                                {lang.value}:{value}
                            </li>
                            <li>
                                {lang.subGroupCode}:{subGroupCode}
                            </li>
                            <li>
                                {lang.samplesCount}:{sampleCount}
                            </li>
                        </ul>
                    </div>
                    <Table columns={columns} dataSource={dataSource} pagination={false} bordered size="middle" />
                </ModalControl>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.getControlChartsData(false);
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpdate = nextState.controlChartModes != this.state.controlChartModes || nextProps.params.pointId != this.props.params.pointId;
        if (isUpdate) {
            this.getControlChartsData();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getSamplesSettingFormData(values) {
        this.setState({
            sampleSettings: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    handleCancelModal() {
        this.setState({
            visible: false,
            subGroup: null,
        });
    }

    getChartPointMessage(value) {
        this.setState({
            visible: value.visible,
            subGroup: value.subGroup,
        });
    }

    getChangeControlChartSetBoxValue(values) {
        this.setState({
            controlChartModes: values.controlChartModes,
            subGroupCapacity: values.subGroupCapacity,
        });
    }

    setRequestParams(isPrompt = true) {
        const { lang } = this.props;
        const { pointId } = this.props.params;
        const { sampleSettings, controlChartModes, subGroupCapacity } = this.state;
        const { limit, timeFrom, timeTo, codes } = sampleSettings || {};
        let dimensionId = parseInt(pointId, 10);
        if (!dimensionId) {
            isPrompt && message.error(lang.noPointSelect);
            return null;
        }
        return {
            limit: limit,
            measuredAtFrom: timeFrom,
            measuredAtTo: timeTo,
            codes: codes,
            controlChartModes: controlChartModes,
            subGroupCapacity: subGroupCapacity,
            dimensionId: dimensionId,
        };
    }

    getControlChartsData(isPrompt = true) {
        if (this.state.isLoading) {
            return;
        }
        const options = this.setRequestParams(isPrompt);
        if (!options) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.controlChartDataRequest(options);
            },
        );
    }

    controlChartDataRequest(options) {
        controlChartApi
            .getControlChartsData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        controlCharts: body.controlCharts,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                    });
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: ControlChartPage,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
