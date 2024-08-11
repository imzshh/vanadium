/**
 * Created by Administrator on 2016-7-6.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CorrelationDimensionsTable from '../components/CorrelationDimensionsTable';
import CrossCorrelationPartsChart from '../components/CrossCorrelationPartsChart';
import CrossCorrelationPartsTable from '../components/CrossCorrelationPartsTable';
import LoadingControl from 'LoadingControl';
import PartsSwitch from '../components/PartsSwitch';
import SamplesSettingModal from '../components/SamplesSettingModal';
import SelectDimensionsTable from '../components/SelectDimensionsTable';
import SelectSamplesTable from '../components/SelectSamplesTable';
import { Button, Card, Radio, Checkbox } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;

import * as correlationApi from '../apis/correlationApi';

class CrossCorrelationPartsPage extends Component {
    constructor(props) {
        super(props);
        let sampleCache = webtop.getLocalStorageItem('sampleSetting');
        const { timeFrom, timeTo, codes, limit } = (sampleCache && webtop.jsonParse(sampleCache)) || {};
        this.state = {
            thisSampleModalVisible: false,
            compareSampleModalVisible: false,
            dimensionId: null,
            cycleMappings: [],
            dimensionMappings: [],
            thisSampleData: {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes || '',
                limit: limit || 50,
            },
            compareSampleData: {
                timeFrom: undefined,
                timeTo: undefined,
                codes: '',
                limit: 50,
            },
            chartType: 'line',
            showType: 'chart',
            checked: false,
            correlationDimensions: null,
            secondPartId: null,
            correlations: null,
            metricSet1: null,
            metricSet2: null,
            isLoading: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId } = this.props.params;
        const {
            thisSampleData,
            thisSampleModalVisible,
            compareSampleModalVisible,
            compareSampleData,
            showType,
            isLoading,
            secondPartId,
            chartType,
            checked,
            metricSet1,
            metricSet2,
            correlations,
            correlationDimensions,
            cycleMappings,
            dimensionMappings,
        } = this.state;

        const chartData = metricSet1 && metricSet2 ? [metricSet1, metricSet2] : null;
        const inlineStyle = {
            display: 'inline-block',
            marginLeft: '10px',
        };
        let cardTitleHtml = '',
            chartClassName = '',
            tableClassName = 'v-correlation-dimension-table v-hide-container';
        if (showType == 'table') {
            chartClassName = 'v-hide-container';
            tableClassName = 'v-correlation-dimension-table';
        } else {
            cardTitleHtml = (
                <div>
                    <div style={inlineStyle}>
                        <RadioGroup value={chartType} onChange={this.handleChartShowTypeChange.bind(this)}>
                            <RadioButton key="line" value="line">
                                {lang.tendencyChart}
                            </RadioButton>
                            <RadioButton key="scatter" value="scatter">
                                {lang.scatter}
                            </RadioButton>
                        </RadioGroup>
                    </div>
                    <div style={inlineStyle}>
                        <Checkbox checked={checked} disabled={chartType == 'scatter'} onChange={this.handleShowAllSamplesData.bind(this)}>
                            {lang.showAllSamplesData}
                        </Checkbox>
                    </div>
                </div>
            );
        }

        const exportUrl = `/export/CrossCorrelationPartsExport`;
        let crossCorrelationPartsData = JSON.stringify({
            ModelId1: partId,
            ModelId2: secondPartId,
            CycleMappings: cycleMappings,
            DimensionMappings: dimensionMappings,
        });

        const firstCycleIds = [];
        const secondCycleIds = [];
        cycleMappings &&
            cycleMappings.forEach((cycle) => {
                firstCycleIds.push(cycle.cycleId1);
                secondCycleIds.push(cycle.cycleId2);
            });

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <Card
                        title={lang.sampleSettingOfThisPart}
                        extra={<span onClick={this.showSampleSettingOfThisPartModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}
                    >
                        <SamplesSettingModal
                            title={lang.changeSamplesSetting}
                            showContent={true}
                            data={thisSampleData}
                            visible={thisSampleModalVisible}
                            onQuery={this.getSamplesSettingOfThisPartData.bind(this)}
                            onShowModal={this.hideSampleSettingOfThisPartModalClick.bind(this)}
                        />
                    </Card>
                    <Card
                        title={lang.sampleCompare}
                        extra={<span onClick={this.showSamplesSettingCompareModalClick.bind(this)}>{lang.changeSamplesSetting}</span>}
                    >
                        <SamplesSettingModal
                            title={lang.changeSamplesSetting}
                            showContent={true}
                            data={compareSampleData}
                            visible={compareSampleModalVisible}
                            onQuery={this.getSamplesSettingCompareData.bind(this)}
                            onShowModal={this.hideSamplesSettingCompareModalClick.bind(this)}
                        />
                        <div className="v-part-select-form">
                            <PartsSwitch width partId={secondPartId} showItem="part" isInit={false} onPartChange={this.handleGetPartId.bind(this)} />
                        </div>
                    </Card>
                    <Card title={lang.samplesSelect}>
                        <SelectSamplesTable
                            key="66"
                            firstPartId={partId}
                            firstSampleSetting={thisSampleData}
                            secondPartId={secondPartId}
                            secondSampleSetting={compareSampleData}
                            onChange={this.handleSamplesChange.bind(this)}
                        />
                    </Card>
                    <Card title={lang.pointSelect}>
                        <SelectDimensionsTable key="88" firstPartId={partId} secondPartId={secondPartId} onChange={this.handleDimensionsChange.bind(this)} />
                    </Card>
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.getDualModelsDimensionCorrelationsData.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                {isLoading ? (
                    <div className="v-part-chart-container">
                        <LoadingControl isLoading={isLoading} />
                    </div>
                ) : (
                    <div className="v-part-chart-container v-position-relative">
                        <div className="v-select-dimension-table">
                            <CorrelationDimensionsTable data={correlations} onChange={this.handleSelectedTableRows.bind(this)} />
                        </div>
                        <div className="v-cross-part-correlation-chart">
                            <div className="v-chart-switch-radio">
                                <RadioGroup value={showType} onChange={this.handleDataShowTypeChange.bind(this)}>
                                    <RadioButton key="chart" value="chart">
                                        {lang.chart}
                                    </RadioButton>
                                    <RadioButton key="table" value="table">
                                        {lang.table}
                                    </RadioButton>
                                </RadioGroup>
                            </div>
                            <form className="crossCorrelationPartExportForm" action={exportUrl} method="Post">
                                <input type="hidden" name="crossCorrelationPartsPost" value={crossCorrelationPartsData} />
                                <Button className="crossCorrelationPartExportButton" type="ghost" htmlType="submit">
                                    {lang.export}
                                </Button>
                            </form>
                            <div className="v-data-show-div v-card-top-border">
                                <Card title={cardTitleHtml}>
                                    <div className={chartClassName}>
                                        <CrossCorrelationPartsChart
                                            data={chartData}
                                            chartType={chartType}
                                            isShowEmpty={checked}
                                            animation={false}
                                            correlationDimensions={correlationDimensions}
                                        />
                                    </div>
                                    <div className={tableClassName}>
                                        <label>{lang.part}1</label>
                                        <CrossCorrelationPartsTable data={metricSet1} cycleIds={firstCycleIds} />
                                        <label>{lang.part}2</label>
                                        <CrossCorrelationPartsTable data={metricSet2} cycleIds={secondCycleIds} />
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtop.isLiteApp(appState);
        isLite && this.context.router.push('/liteInfo');
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpdate = nextProps.params.partId != this.props.params.partId || nextState.secondPartId != this.state.secondPartId;
        if (isUpdate) {
            this.setState({
                cycleMappings: [],
                dimensionMappings: [],
                correlations: null,
                correlationDimensions: null,
                metricSet1: null,
                metricSet2: null,
            });
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSamplesChange(cycleMappings) {
        this.setState({
            cycleMappings: cycleMappings,
        });
    }

    handleDimensionsChange(dimensionMappings) {
        this.setState({
            dimensionMappings: dimensionMappings,
        });
    }

    handleSelectedTableRows(keys) {
        this.setState({
            correlationDimensions: keys,
        });
    }

    handleDataShowTypeChange(e) {
        this.setState({
            showType: e.target.value,
        });
    }

    handleChartShowTypeChange(e) {
        this.setState({
            chartType: e.target.value,
        });
    }

    handleShowAllSamplesData(e) {
        this.setState({
            checked: e.target.checked,
        });
    }

    handleGetPartId(part) {
        this.setState({
            secondPartId: part.partId,
        });
    }

    getSamplesSettingOfThisPartData(values) {
        this.setState({
            thisSampleData: values,
        });
        webtop.setLocalStorageItem('sampleSetting', JSON.stringify(values));
    }

    showSampleSettingOfThisPartModalClick() {
        this.setState({
            thisSampleModalVisible: true,
        });
    }

    hideSampleSettingOfThisPartModalClick(flag) {
        this.setState({
            thisSampleModalVisible: flag,
        });
    }

    getSamplesSettingCompareData(values) {
        this.setState({
            compareSampleData: values,
        });
        webtop.setLocalStorageItem('crossCorrelationPartsPage', JSON.stringify(values));
    }

    showSamplesSettingCompareModalClick() {
        this.setState({
            compareSampleModalVisible: true,
        });
    }

    hideSamplesSettingCompareModalClick(flag) {
        this.setState({
            compareSampleModalVisible: flag,
        });
    }

    getDualModelsDimensionCorrelationsData() {
        if (this.state.isLoading) {
            return false;
        }
        const { partId } = this.props.params;
        const { secondPartId, cycleMappings, dimensionMappings } = this.state;
        let options = {
            modelId1: partId,
            modelId2: secondPartId,
            cycleMappings: cycleMappings,
            dimensionMappings: dimensionMappings,
            includeMetricSet: true,
        };
        this.setState(
            {
                isLoading: true,
            },
            () => {
                correlationApi
                    .postDualModelsDimensionCorrelationsData(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                correlations: body.correlations,
                                correlationDimensions: null,
                                metricSet1: body.metricSet1,
                                metricSet2: body.metricSet2,
                                isLoading: false,
                            });
                        }
                    })
                    .catch((err) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                        }
                        this.props.setError(err);
                    });
            },
        );
    }
}

CrossCorrelationPartsPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: CrossCorrelationPartsPage,
    stateProps: ['appState', 'lang'],
    actionProps: ['setError'],
});
