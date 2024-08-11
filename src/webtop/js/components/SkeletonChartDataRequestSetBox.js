/**
 * Created by benyue.liu on 2016/11/9.
 */
import React, { Component } from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, message } from 'antd';
import SamplesSettingModal from './SamplesSettingModal';
import SkeletonChartSetModal from './SkeletonChartSetModal';
import * as metricSetApi from '../apis/metricSetApi';

class SkeletonChartDataRequestSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sampleSetModalVisible: false,
            skeletonChartSetModalVisible: false,
            sampleForm: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            metricSet: null,
            skeletonChartSet: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        const { sampleSetModalVisible, sampleForm, skeletonChartSetModalVisible, skeletonChartSet } = this.state;
        return (
            <ul className="v-ul-inline-block v-ul-height">
                <li className="v-toolbar">
                    <Button onClick={this.handleShowSetSampleModalClick.bind(this)}>{lang.sampleSet}</Button>
                    <Button onClick={this.handleShowSetSkeletonChartModalClick.bind(this)}>{lang.skeletonChartEdit}</Button>
                    <SamplesSettingModal
                        title={lang.changeSamplesSetting}
                        data={sampleForm}
                        visible={sampleSetModalVisible}
                        showContent={false}
                        onQuery={this.handleGetSampleFormData.bind(this)}
                        onShowModal={this.handleHideSampleSetModal.bind(this)}
                    />
                    <SkeletonChartSetModal
                        visible={skeletonChartSetModalVisible}
                        params={{ partId: modelId }}
                        data={skeletonChartSet}
                        onSure={this.handleSureSkeletonChartSet.bind(this)}
                        onShowModal={this.handleShowOrHideSkeletonChartSetModal.bind(this)}
                    />
                </li>
            </ul>
        );
    }

    componentWillMount() {
        const { chartSet } = this.props;
        this.initStateSet(chartSet);
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { metricSet } = this.state;
        if (metricSet != nextState.metricSet) {
            this.getSkeletonMetricSetDataRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initStateSet(chartSet) {
        if (chartSet) {
            const { skeletonChartSet, timeFrom, timeTo, codes, limit } = chartSet;
            this.setState({
                skeletonChartSet: skeletonChartSet,
                sampleForm: {
                    timeFrom: timeFrom || undefined,
                    timeTo: timeTo || undefined,
                    codes: codes || '',
                    limit: limit || 50,
                },
            });
        }
    }

    handleSureSkeletonChartSet(data) {
        const { sampleForm, skeletonChartSet } = this.state;
        this.setState(
            {
                skeletonChartSetModalVisible: false,
                skeletonChartSet: data,
            },
            () => {
                const dimensionIds = this.getDimensionIds(skeletonChartSet);
                const nextDimensionIds = this.getDimensionIds(data);
                const isEqual = this.isEqualDimensionIds(dimensionIds, nextDimensionIds);
                if (!isEqual && nextDimensionIds.length) {
                    const options = {
                        timeFrom: sampleForm.timeFrom,
                        timeTo: sampleForm.timeTo,
                        codes: sampleForm.codes,
                        limit: sampleForm.limit,
                        dimensionIds: nextDimensionIds,
                        includeDimensionStatistic: true,
                    };
                    this.getMetricSetData(options);
                }
            },
        );
    }

    isEqualDimensionIds(dimensionIds, nextDimensionIds) {
        let isEqual = true;
        if (dimensionIds.length != nextDimensionIds.length) {
            return false;
        }
        dimensionIds &&
            dimensionIds.forEach((item) => {
                if (nextDimensionIds.indexOf(item) == -1) {
                    isEqual = false;
                }
            });
        return isEqual;
    }

    handleShowSetSkeletonChartModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            skeletonChartSetModalVisible: true,
        });
    }

    handleShowOrHideSkeletonChartSetModal() {
        this.setState({
            skeletonChartSetModalVisible: false,
        });
    }

    handleShowSetSampleModalClick() {
        const { lang } = this.props;
        const { modelId } = this.props.params;
        if (!modelId) {
            message.error(lang.noSelectedPart);
            return;
        }
        this.setState({
            sampleSetModalVisible: true,
        });
    }

    handleGetSampleFormData(data) {
        const { sampleForm, skeletonChartSet } = this.state;
        this.setState(
            {
                sampleForm: data,
            },
            () => {
                const dimensionIds = this.getDimensionIds(skeletonChartSet);
                if (!objectUtility.isEqualObj(sampleForm, data) && dimensionIds.length) {
                    const options = {
                        timeFrom: sampleForm.timeFrom,
                        timeTo: sampleForm.timeTo,
                        codes: sampleForm.codes,
                        limit: sampleForm.limit,
                        dimensionIds: dimensionIds,
                        includeDimensionStatistic: true,
                    };
                    this.getMetricSetData(options);
                }
            },
        );
    }

    getDimensionIds(skeletonChartSet) {
        const dimensionIds = [];
        if (!skeletonChartSet) {
            return dimensionIds;
        }
        const components = skeletonChartSet.detail.components;
        const config = components[0].componentConfig;
        const features = config ? config.features : [];
        if (features && features.length) {
            features.forEach((feature) => {
                if (feature.pointXId != null) {
                    const pointXId = parseInt(feature.pointXId, 10);
                    dimensionIds.indexOf(pointXId) == -1 && dimensionIds.push(pointXId);
                }
                if (feature.pointYId != null) {
                    const pointYId = parseInt(feature.pointYId, 10);
                    dimensionIds.indexOf(pointYId) == -1 && dimensionIds.push(pointYId);
                }
            });
        }
        return dimensionIds;
    }

    handleHideSampleSetModal(visible) {
        this.setState({
            sampleSetModalVisible: visible,
        });
    }

    getMetricSetData(options) {
        if (!options) {
            return;
        }
        metricSetApi
            .getMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        metricSet: body.metricSet,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.props.setError(err);
                }
            });
    }

    getSkeletonMetricSetDataRequest() {
        const { sampleForm, skeletonChartSet, metricSet } = this.state;
        const components = skeletonChartSet.detail.components;
        const config = components[0].componentConfig;
        const features = config ? config.features : [];
        const backgroundImageBase64Data = config ? config.backgroundImageBase64Data : '';
        const deviationScaleTimes = config ? config.deviationScaleTimes : 100;
        let newChartSet = {
            timeFrom: sampleForm.timeFrom,
            timeTo: sampleForm.timeTo,
            codes: sampleForm.codes,
            limit: sampleForm.limit,
            backgroundImageBase64Data: backgroundImageBase64Data,
            features: features,
            deviationScaleTimes: deviationScaleTimes,
            title: skeletonChartSet.name,
            skeletonChartSet: skeletonChartSet,
        };
        const { onSubmit, chartSet } = this.props;
        if (chartSet) {
            newChartSet = Object.assign({}, chartSet, newChartSet);
        }
        if (onSubmit) {
            onSubmit({
                chartSet: newChartSet,
                metricSet: metricSet,
            });
        }
    }
}

export default reduxUtility.connectComponent({
    component: SkeletonChartDataRequestSetBox,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
