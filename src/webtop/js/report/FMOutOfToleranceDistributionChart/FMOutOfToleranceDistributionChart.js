/**
 * Created by benyue.liu on 2017/7/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as dimensionUtility from '../../utilities/dimensionUtility';
import * as toleranceUtility from '../../utilities/toleranceUtility';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from 'LoadingControl';
import FMOutOfToleranceDistributionBox from './FMOutOfToleranceDistributionBox';
import { Input } from 'antd';

import * as modelApi from '../../apis/modelApi';

class FMOutOfToleranceDistributionChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
            sampleCode: '',
        };
    }

    render() {
        const { params, chartConfig, componentState, lang, dataSource, title } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading, sampleCode } = this.state;
        const { partId } = params || {};

        const contentClassName = isLoading || !dataSource ? 'v-hide-div' : '';
        const isShowPrompt = !dataSource && !isLoading;

        let subTitle = '';
        if (!dataSource) {
            subTitle = lang.noSelectedDataSource;
        }

        const { borderWidth, borderType, borderColor } = chartConfig || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        const { outOfToleranceGroups } = this.getCurrentPartData();

        if (componentState == 'export') {
            return (
                <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                    <div className="v-distribution-header">
                        <Input type="textarea" value={title} className="v-table-textarea v-text-input" autosize={{ minRows: 1, maxRows: 3 }} />
                        {sampleCode && <div className="v-sample-info">Sample: {sampleCode}</div>}
                        <div className="v-shade-container"></div>
                    </div>
                    <div className="v-distribution-body">
                        <div className="v-distribution-chart">
                            <div ref="distributionChart" className="v-report-chart" />
                        </div>
                        <div className="v-distribution-chart-box">
                            <FMOutOfToleranceDistributionBox data={outOfToleranceGroups} />
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="v-relative-wrapper v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={isShowPrompt} title={lang.FMOutOfToleranceDistributionChart} subTitle={subTitle} />
                <div className={contentClassName}>
                    <div className="v-distribution-header">
                        <Input
                            type="textarea"
                            value={title}
                            className="v-table-textarea v-text-input"
                            autosize={{ minRows: 1, maxRows: 3 }}
                            onFocus={this.handleInputFocus.bind(this)}
                            onBlur={this.handleInputBlur.bind(this)}
                            onChange={this.handleTitleChange.bind(this)}
                        />
                        {componentState == 'view' && <div className="v-shade-container"></div>}
                        {sampleCode && <div className="v-sample-info">Sample: {sampleCode}</div>}
                    </div>
                    <div className="v-distribution-body">
                        <div className="v-distribution-chart">
                            <div ref="distributionChart" className="v-report-chart" />
                        </div>
                        <div className="v-distribution-chart-box">
                            <FMOutOfToleranceDistributionBox data={outOfToleranceGroups} />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, chartConfig } = this.props;

        const { DataSourceName } = chartConfig || {};

        if (componentState != 'archived') {
            this.setDistributionChart();
        }

        this.setLoadDataTimeout();
        if (componentState == 'export' || componentState == 'archived') {
            if (DataSourceName) {
                if (dataStatus != 100) {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            } else {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }

        this.loadRegions();
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentWillReceiveProps(nextProps, nextState) {
        const { dataStatus, componentState } = nextProps;
        if (componentState != 'archived' && dataStatus != this.props.dataStatus) {
            this.setState({
                isLoading: dataStatus == 100,
            });
        }
    }

    componentDidUpdate(prevProps, nextState) {
        const { onLoaded, componentState, params, chartConfig, dataSource, dataStatus, isMoving, parts } = this.props;

        if (this.__getPartId(prevProps) != this.__getPartId(this.props)) {
            this.loadRegions();
        }

        if (componentState != 'archived') {
            let isUpdateChart =
                dataSource != prevProps.dataSource || isMoving != prevProps.isMoving || !objectUtility.isEqualObj(chartConfig, prevProps.chartConfig) || parts != prevProps.parts;
            if (isUpdateChart) {
                this.setDistributionChart();
            }
        }

        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != prevProps.dataStatus && dataStatus != 100) {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    __getPartId(props) {
        const { dataSource } = props;
        if (!dataSource) {
            return null;
        }
        const { dimensions } = dataSource;
        if (dimensions && dimensions[0]) {
            return dimensions[0].modelId;
        }

        return null;
    }


    loadRegions() {
        const partId = this.__getPartId(this.props);
        if (!partId) {
            return;
        }

        const { parts, dataSource, getModelDetailRequest } = this.props;
        if (!dataSource) {
            return;
        }

        let part = parts && parts.getById(partId);
        if (!part) {
            return;
        }

        let regions = part && part.get('regions');
        if (!regions) {
            getModelDetailRequest({ modelId: partId });
        }
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    handleInputFocus(e) {
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleInputBlur(e) {
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTitleChange(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        const { onChange } = this.props;
        onChange && onChange(value);
    }

    getCurrentPartData() {
        const { dataSource, parts } = this.props;
        const { regionName, regionId } = this.props.params || {};
        const greenDimensionsOfFM = [];
        const yellowDimensionsOfFM = [];
        const redDimensionsOfFM = [];
        const outOfToleranceOneGroup = [];
        const outOfToleranceTwoGroup = [];
        const outOfToleranceThreeGroup = [];
        const outOfToleranceFourGroup = [];
        const outOfToleranceFiveGroup = [];
        let sampleCode = '';
        if (dataSource) {
            const { dimensions, cycles } = dataSource;

            const lastCycle = cycles && cycles.length && cycles[cycles.length - 1];
            lastCycle && (sampleCode = lastCycle.code);

            let part;

            let regions = null;
            if (dimensions && dimensions[0]) {
                part = parts && parts.getById(dimensions[0].modelId);
                regions = part && part.get('regions');
            }
            let dimensionIdsInRegion = [];
            if (regionName || regionId) {
                regions &&
                    regions.forEach((region) => {
                        if (regionName == region.get('name') || region.get('id') == regionId) {
                            dimensionIdsInRegion = region.get('dimensionIds') || [];
                        }
                    });
            }

            const partConvention = (part && part.get('convention')) || 'SMPV';

            var dimensionCount = 0;
            dimensions &&
                dimensions.forEach((dimension) => {
                    const dimensionId = dimension.id;

                    if (partConvention == 'SMPV') {
                        if (!dimensionUtility.shouldCountForQualityStatisticForSMPV(dimension)) {
                            return;
                        }
                    }

                    if ((regionId || regionName) && dimensionIdsInRegion.indexOf(dimensionId) == -1) {
                        return;
                    }

                    const lastMetric = dimension.metrics && lastCycle && dimension.metrics.find((item) => lastCycle.id == item.cycleId);
                    const deviation = lastMetric && lastMetric.deviation;

                    if (deviation == null) {
                        // 未测量点不参与统计
                        // greenDimensionsOfFM.push(0);
                        return;
                    }
                    const tolerances = dimension.tolerances;
                    const description = dimension.description;
                    const code = dimension.code;
                    const toleranceJson = {};
                    let specLower = null;
                    let specUpper = null;
                    let trendLower = null;
                    let trendUpper = null;
                    tolerances &&
                        tolerances.forEach((tolerance) => {
                            toleranceJson[tolerance.code] = tolerance.value;
                            if (tolerance.code == 'SpecLower') {
                                specLower = tolerance.value;
                            } else if (tolerance.code == 'SpecUpper') {
                                specUpper = tolerance.value;
                                // }else if(tolerance.code == 'trendlower'){
                                //     trendlower = tolerance.value;
                                // }else if(tolerance.code == 'trendupper'){
                                //     trendupper = tolerance.value;
                            }
                        });

                    // TODO: MeasurementUncertainty功能实现
                    trendLower = toleranceUtility.calcLowerTrend(specLower, specUpper);
                    trendUpper = toleranceUtility.calcUpperTrend(specLower, specUpper);

                    const isSpecToleranceSet = chartUtility.isSpecToleranceSet(toleranceJson);
                    const isTrendToleranceSet = isSpecToleranceSet;
                    // const isTrendToleranceSet = chartUtility.isTrendToleranceSet(toleranceJson);
                    if (isTrendToleranceSet && isSpecToleranceSet) {
                        if (deviation >= trendLower && deviation <= trendUpper) {
                            greenDimensionsOfFM.push(0);
                        } else if (deviation >= specLower && deviation <= specUpper) {
                            yellowDimensionsOfFM.push(0);
                        } else {
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if (isTrendToleranceSet && !isSpecToleranceSet) {
                        if (trendLower <= deviation && deviation <= trendUpper) {
                            greenDimensionsOfFM.push(0);
                        } else if (trendUpper < deviation || deviation < trendLower) {
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if (!isTrendToleranceSet && isSpecToleranceSet) {
                        if (specLower <= deviation && deviation <= specUpper) {
                            greenDimensionsOfFM.push(0);
                        } else if (specUpper < deviation || deviation < specLower) {
                            redDimensionsOfFM.push(0);
                        }
                    }
                    if (!isTrendToleranceSet && !isSpecToleranceSet) {
                        greenDimensionsOfFM.push(0);
                    }
                    if (specUpper !== null && specUpper < deviation) {
                        const diffValue = deviation - specUpper;
                        if (0 < diffValue && diffValue <= 0.5) {
                            outOfToleranceOneGroup.push({
                                value: diffValue,
                                code: code,
                                description: description,
                            });
                        } else if (0.5 < diffValue && diffValue <= 1) {
                            outOfToleranceTwoGroup.push({
                                value: diffValue,
                                code: code,
                                description: description,
                            });
                        } else if (1 < diffValue && diffValue <= 1.5) {
                            outOfToleranceThreeGroup.push({
                                value: diffValue,
                                code: code,
                                description: description,
                            });
                        } else if (1.5 < diffValue && diffValue <= 2) {
                            outOfToleranceFourGroup.push({
                                value: diffValue,
                                code: code,
                                description: description,
                            });
                        } else if (2 < diffValue) {
                            outOfToleranceFiveGroup.push({
                                value: diffValue,
                                code: code,
                                description: description,
                            });
                        }
                    } else {
                        if (specLower !== null && specLower > deviation) {
                            const diffValue = specLower - deviation;
                            if (0 < diffValue && diffValue <= 0.5) {
                                outOfToleranceOneGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description,
                                });
                            } else if (0.5 < diffValue && diffValue <= 1) {
                                outOfToleranceTwoGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description,
                                });
                            } else if (1 < diffValue && diffValue <= 1.5) {
                                outOfToleranceThreeGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description,
                                });
                            } else if (1.5 < diffValue && diffValue <= 2) {
                                outOfToleranceFourGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description,
                                });
                            } else if (2 < diffValue) {
                                outOfToleranceFiveGroup.push({
                                    value: diffValue,
                                    code: code,
                                    description: description,
                                });
                            }
                        }
                    }
                });
        }
        const totalOutOfTolerances = {
            green: greenDimensionsOfFM,
            yellow: yellowDimensionsOfFM,
            red: redDimensionsOfFM,
        };
        const outOfToleranceGroups = [
            {
                name: '0-0.5mm',
                data: outOfToleranceOneGroup,
            },
            {
                name: '0.5-1.0mm',
                data: outOfToleranceTwoGroup,
            },
            {
                name: '1.0-1.5mm',
                data: outOfToleranceThreeGroup,
            },
            {
                name: '1.5-2.0mm',
                data: outOfToleranceFourGroup,
            },
            {
                name: '>2.0mm',
                data: outOfToleranceFiveGroup,
            },
        ];
        return { totalOutOfTolerances, outOfToleranceGroups, sampleCode };
    }

    setDistributionChart() {
        const { lang, params, chartConfig, isMoving } = this.props;
        const chartSet = Object.assign({}, params, chartConfig, { lang, isShowTooltip: !isMoving });
        const chartData = this.getCurrentPartData();
        this.setState({
            sampleCode: chartData.sampleCode,
        });
        const option = chartUtility.setDistributionChart(chartData, chartSet);
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.distributionChart);
        this.myChart.setOption(option);
    }
}

export default reduxUtility.connectComponent({
    component: FMOutOfToleranceDistributionChart,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
