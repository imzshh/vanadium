/**
 * Created by benyue.liu on 2016/10/14.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';
import { Button, Input, Modal, Form, DatePicker, Spin, InputNumber } from 'antd';
const createForm = Form.create;
const FormItem = Form.Item;

import ModalControl from './ModalControl';
import SkeletonChart from '../components/SkeletonChart';
import * as metricSetApi from '../apis/metricSetApi';
import moment from 'moment';

class SkeletonChartViewAndEditBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            skeletonName: '',
            timeFrom: undefined,
            timeTo: undefined,
            codes: '',
            limit: 5,
            features: [],
            components: null,
            metricSet: null,
            componentConfig: {},
            backgroundImageBase64Data: '',
            deviationScaleTimes: 100,
            sampleSetModalVisible: false,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang } = this.props;
        const {
            skeletonName,
            components,
            timeFrom,
            timeTo,
            codes,
            limit,
            sampleSetModalVisible,
            features,
            backgroundImageBase64Data,
            metricSet,
            deviationScaleTimes,
            isLoadingFlag,
            componentConfig,
        } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-init-loading">
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            );
        }
        let skeletonChartStyle = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '500px',
            height: '500px',
        };
        if (components && components.length) {
            skeletonChartStyle = {
                position: 'absolute',
                top: components[0].top || 0,
                left: components[0].left || 0,
                width: components[0].width || 500,
                height: components[0].height || 500,
            };
        }
        const formItemLayout = {
            labelCol: { span: 7 },
            wrapperCol: { span: 15 },
        };
        const { axisXMin, axisXMax, axisYMin, axisYMax, axisXAutoRange, axisYAutoRange } = componentConfig || {};
        const chartSet = {
            deviationScaleTimes,
            features,
            backgroundImageBase64Data,
            axisXMin,
            axisXMax,
            axisYMin,
            axisYMax,
            axisXAutoRange,
            axisYAutoRange,
        };
        const dateFormat = 'YYYY-MM-DD HH:mm:ss';
        return (
            <div>
                <div className="v-pointchart-content-top-tool">
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li>
                            <Input value={skeletonName} disabled={true} />
                        </li>
                        <li className="v-toolbar">
                            <Button onClick={this.handleShowSampleSetModal.bind(this)}>{lang.sampleSet}</Button>
                            <ModalControl
                                maskClosable={false}
                                visible={sampleSetModalVisible}
                                title={lang.changeSamplesSetting}
                                onOk={this.getSampleSetFormData.bind(this)}
                                onCancel={this.handleHideSampleSetModal.bind(this)}
                            >
                                <div className="v-modal-body-padding">
                                    <Form horizontal>
                                        <FormItem {...formItemLayout} label={lang.startTime}>
                                            <DatePicker
                                                showTime
                                                value={timeFrom ? moment(timeFrom, dateFormat) : null}
                                                onChange={this.handleSetTimeFromChange.bind(this)}
                                                format={dateFormat}
                                            />
                                        </FormItem>
                                        <FormItem {...formItemLayout} label={lang.endTime}>
                                            <DatePicker
                                                showTime
                                                value={timeTo ? moment(timeTo, dateFormat) : null}
                                                onChange={this.handleSetTimeToChange.bind(this)}
                                                format={dateFormat}
                                            />
                                        </FormItem>
                                        <FormItem {...formItemLayout} label={lang.carBodyCode}>
                                            <Input type="text" value={codes} onChange={this.handleSetCodesChange.bind(this)} style={{ width: '180px' }} />
                                        </FormItem>
                                        <FormItem {...formItemLayout} label={lang.samplesCount}>
                                            {lang.nearest}
                                            <InputNumber
                                                style={{ marginLeft: '5px', marginRight: '5px' }}
                                                value={limit}
                                                onChange={this.handleSetLimitChange.bind(this)}
                                            />
                                            {lang.samplesEnd}
                                        </FormItem>
                                    </Form>
                                </div>
                            </ModalControl>
                        </li>
                    </ul>
                </div>
                <div className="v-pointchart-content-chart">
                    <SkeletonChart style={skeletonChartStyle} isEdit={false} chartSet={chartSet} chartData={metricSet} animation={false} />
                </div>
            </div>
        );
    }

    componentWillMount() {
        let sampleSetting = webtop.getLocalStorageItem('skeletonChartSampleSetting');
        if (sampleSetting) {
            sampleSetting = webtop.jsonParse(sampleSetting);
            this.setState({
                timeFrom: sampleSetting.timeFrom || undefined,
                timeTo: sampleSetting.timeTo || undefined,
                codes: sampleSetting.codes || '',
                limit: sampleSetting.limit || 5,
            });
        }
        const { timeFrom, timeTo, codes, limit } = this.state;
        const sample = sampleSetting ? sampleSetting : { timeFrom, timeTo, codes, limit };
        const { data } = this.props;
        this.initSkeletonChartData(data, sample);
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { onMetricSet } = this.props;
        const { partId, regionId } = this.props.params;
        const nextParams = nextProps.params || {};
        if (partId != nextParams.partId || regionId != nextParams.regionId) {
            this.setState(
                {
                    metricSet: null,
                },
                () => {
                    onMetricSet(null);
                },
            );
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    componentWillReceiveProps(nextProps) {
        const { data } = nextProps;
        if (data != this.props.data) {
            this.initSkeletonChartData(data, this.state);
        }
    }

    handleSetTimeFromChange(date, string) {
        this.setState({
            timeFrom: string ? string : undefined,
        });
    }

    handleSetTimeToChange(date, string) {
        this.setState({
            timeTo: string ? string : undefined,
        });
    }

    handleSetCodesChange(e) {
        this.setState({
            codes: e.target.value,
        });
    }

    handleSetLimitChange(value) {
        this.setState({
            limit: value,
        });
    }

    initSkeletonChartData(data, sample) {
        if (data) {
            const components = data.detail.components;
            const config = components[0].componentConfig;
            const features = config ? config.features : [];
            const backgroundImageBase64Data = config ? config.backgroundImageBase64Data : '';
            this.setState(
                {
                    skeletonName: data.name,
                    features: features,
                    components: components,
                    deviationScaleTimes: config.deviationScaleTimes || 100,
                    backgroundImageBase64Data: backgroundImageBase64Data,
                    componentConfig: config,
                },
                () => {
                    this.getMetricSetDataRequest(sample, features);
                },
            );
        }
    }

    handleShowSampleSetModal() {
        this.setState({
            sampleSetModalVisible: true,
        });
    }

    handleHideSampleSetModal() {
        this.setState({
            sampleSetModalVisible: false,
        });
    }

    getSampleSetFormData() {
        this.setState({
            sampleSetModalVisible: false,
        });
        const { timeFrom, timeTo, codes, limit, features } = this.state;
        const sample = { timeFrom, timeTo, codes, limit };
        this.getMetricSetDataRequest(sample, features);
        webtop.setLocalStorageItem('skeletonChartSampleSetting', JSON.stringify(sample));
    }

    getMetricSetDataRequest(sample, features) {
        const { onMetricSet } = this.props;
        const pointIds = [];
        if (features && features.length) {
            features.forEach((feature) => {
                pointIds.push(feature.pointXId);
                pointIds.push(feature.pointYId);
            });
        }
        if (!pointIds || !pointIds.length) {
            return;
        }
        this.setState(
            {
                isLoadingFlag: true,
            },
            () => {
                let options = {
                    timeFrom: sample.timeFrom,
                    timeTo: sample.timeTo,
                    codes: sample.codes,
                    limit: sample.limit,
                    dimensionIds: pointIds,
                    includeDimensionStatistic: true,
                };
                metricSetApi
                    .getMetricSet(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState(
                                {
                                    metricSet: body.metricSet,
                                    isLoadingFlag: false,
                                },
                                () => {
                                    onMetricSet && onMetricSet(body.metricSet);
                                },
                            );
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoadingFlag: false,
                            });
                            this.props.setError(err);
                        }
                    });
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartViewAndEditBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
