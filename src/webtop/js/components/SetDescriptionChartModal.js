/**
 * Created by benyue.liu on 2016/11/2.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Button, Form, Select, Checkbox, InputNumber, Radio, Input, message } from 'antd';

const Option = Select.Option;

import ModalControl from './ModalControl';
import ChartDescriptionBox from './ChartDescriptionBox';
import TendencyChartDataRequestSetBox from './TendencyChartDataRequestSetBox';
import HistogramChartDataRequestSetBox from './HistogramChartDataRequestSetBox';
import ControlChartDataRequestSetBox from './ControlChartDataRequestSetBox';
import SkeletonChartDataRequestSetBox from './SkeletonChartDataRequestSetBox';
import QualificationRateChartDataRequestSetBox from './QualificationRateChartDataRequestSetBox';
import SixSigmaChartDataRequestSetBox from './SixSigmaChartDataRequestSetBox';
import CpCpkChartDataRequestSetBox from './CpCpkChartDataRequestSetBox';
import CiiChartDataRequestSetBox from './CiiChartDataRequestSetBox';
import ParetoChartDataRequestSetBox from './ParetoChartDataRequestSetBox';
import CorrelationTrendChartDataRequestSetBox from './CorrelationTrendChartDataRequestSetBox';

class SetDescriptionChartModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modelId: undefined,
            chartType: 'tendency',
            chartData: null,
            chartSet: null,
            isEditChartType: true,
            title: undefined,
        };
    }

    render() {
        const { lang, visible, isEdit } = this.props;
        const { modelId, chartData, chartType, chartSet, title, isEditChartType } = this.state;
        const parts = this.getPartsList();
        const loopOption = (data) => {
            if (!data) {
                return [];
            }
            const optionsHtml = [];
            data.forEach((item) => {
                optionsHtml.push(
                    <Option key={item.key} value={item.key + ''}>
                        {item.name}
                    </Option>,
                );
            });
            return optionsHtml;
        };
        const chartTypes = [
            {
                key: 'tendency',
                name: lang.tendencyChart,
            },
            {
                key: 'histogram',
                name: lang.histogramChart,
            },
            {
                key: 'control',
                name: lang.controlChart,
            },
            {
                key: 'skeleton',
                name: lang.skeletonChart,
            },
            {
                key: 'qualificationRate',
                name: lang.percentageOfPassReport,
            },
            {
                key: 'sixSigma',
                name: lang.sixSigmaReport,
            },
            {
                key: 'cpCpk',
                name: lang.cpCpkReport,
            },
            {
                key: 'cii',
                name: lang.ciiReport,
            },
            {
                key: 'pareto',
                name: lang.paretoChart,
            },
            {
                key: 'correlationTrendChart',
                name: lang.correlationTrendChart,
            },
        ];

        let setChartFormHtml = '';
        const params = { modelId };
        switch (chartType) {
            case 'tendency':
                setChartFormHtml = (
                    <TendencyChartDataRequestSetBox
                        params={params}
                        chartData={chartData}
                        chartSet={chartSet}
                        onSubmit={this.handleGetTendencyChartData.bind(this)}
                    />
                );
                break;
            case 'histogram':
                setChartFormHtml = (
                    <HistogramChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetHistogramChartData.bind(this)} />
                );
                break;
            case 'control':
                setChartFormHtml = <ControlChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetControlChartData.bind(this)} />;
                break;
            case 'skeleton':
                setChartFormHtml = <SkeletonChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetSkeletonChartData.bind(this)} />;
                break;
            case 'qualificationRate':
                setChartFormHtml = (
                    <QualificationRateChartDataRequestSetBox
                        params={params}
                        chartSet={chartSet}
                        onSubmit={this.handleGetQualificationRateChartData.bind(this)}
                    />
                );
                break;
            case 'sixSigma':
                setChartFormHtml = (
                    <SixSigmaChartDataRequestSetBox
                        params={params}
                        chartData={chartData}
                        chartSet={chartSet}
                        onSubmit={this.handleGetSixSigmaChartData.bind(this)}
                    />
                );
                break;
            case 'cpCpk':
                setChartFormHtml = <CpCpkChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetCpCpkChartData.bind(this)} />;
                break;
            case 'cii':
                setChartFormHtml = <CiiChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetCiiChartData.bind(this)} />;
                break;
            case 'pareto':
                setChartFormHtml = <ParetoChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetParetoChartData.bind(this)} />;
                break;
            case 'correlationTrendChart':
                setChartFormHtml = (
                    <CorrelationTrendChartDataRequestSetBox params={params} chartSet={chartSet} onSubmit={this.handleGetCorrelationTrendChartData.bind(this)} />
                );
                break;
        }
        const titleHtml = (
            <ul className="v-ul-inline-block">
                {isEdit ? (
                    <li>
                        <Select
                            value={chartType}
                            placeholder={lang.chart}
                            disabled={!isEditChartType}
                            onChange={this.handleSelectChartChange.bind(this)}
                            style={{ width: '120px' }}
                        >
                            {loopOption(chartTypes)}
                        </Select>
                    </li>
                ) : (
                    ''
                )}
                {isEdit ? (
                    <li>
                        <Select
                            value={modelId ? modelId + '' : modelId}
                            placeholder={lang.part}
                            onChange={this.handleSelectPartIdChange.bind(this)}
                            style={{ width: '120px' }}
                        >
                            {loopOption(parts)}
                        </Select>
                    </li>
                ) : (
                    ''
                )}
                <li>
                    {isEdit ? (
                        <Input
                            style={{ position: 'relative', zIndex: 1 }}
                            value={title}
                            placeholder={lang.title}
                            onChange={this.handleSetChartTitleChange.bind(this)}
                        />
                    ) : (
                        title
                    )}
                </li>
            </ul>
        );

        const footerBtn = (
            <div className="v-toolbar">
                <Button type="primary" onClick={this.handleSettingChartOk.bind(this)}>
                    {lang.ok}
                </Button>
                <Button onClick={this.handleSettingCancel.bind(this)}>{lang.cancel}</Button>
            </div>
        );

        return (
            <ModalControl
                maskClosable={false}
                title={titleHtml}
                visible={visible}
                footer={isEdit ? footerBtn : ''}
                width="650px"
                onCancel={this.handleSettingCancel.bind(this)}
            >
                {isEdit ? <div style={{ paddingLeft: '16px' }}>{setChartFormHtml}</div> : ''}
                <ChartDescriptionBox data={{ chartData }} chartSet={chartSet} animation={false} />
            </ModalControl>
        );
    }

    componentWillMount() {
        const { data } = this.props;
        this.initComponent(data);
    }

    componentDidMount() {
        this.isMountedFlag = true;
    }

    componentWillReceiveProps(nextProps) {
        const { data, visible } = nextProps;
        if (visible != this.props.visible && visible) {
            this.initComponent(data);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    initComponent(data) {
        if (data) {
            const { chartData, chartSet, title, modelId } = data;
            const { type } = chartSet || {};
            this.setState({
                chartType: type || 'tendency',
                isEditChartType: false,
                chartSet: chartSet,
                title: title,
                modelId: modelId,
                chartData: chartData || null,
            });
        }
    }

    handleSetChartTitleChange(e) {
        this.setState({
            title: e.target.value,
        });
    }

    handleGetTendencyChartData(data) {
        let chartSet = {
            type: 'tendency',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet,
        });
    }

    handleGetHistogramChartData(data) {
        let chartSet = {
            type: 'histogram',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.histogram,
            chartSet: chartSet,
        });
    }

    handleGetControlChartData(data) {
        let chartSet = {
            type: 'control',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.controlCharts,
            chartSet: chartSet,
        });
    }

    handleGetSkeletonChartData(data) {
        let chartSet = {
            type: 'skeleton',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            title: chartSet.title,
            chartSet: chartSet,
        });
    }

    handleGetQualificationRateChartData(data) {
        let chartSet = {
            type: 'qualificationRate',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet,
        });
    }

    handleGetSixSigmaChartData(data) {
        let chartSet = {
            type: 'sixSigma',
            showXAxis: true,
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: {
                subChartsData: data.subChartsData,
                chartsData: data.chartsData,
            },
            chartSet: chartSet,
        });
    }

    handleGetCpCpkChartData(data) {
        let chartSet = {
            type: 'cpCpk',
            showXAxis: true,
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: {
                subChartsData: data.subChartsData,
                chartsData: data.chartsData,
            },
            chartSet: chartSet,
        });
    }

    handleGetCiiChartData(data) {
        let chartSet = {
            type: 'cii',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.ciiStatistics,
            chartSet: chartSet,
        });
    }

    handleGetParetoChartData(data) {
        let chartSet = {
            type: 'pareto',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.paretoItems,
            chartSet: chartSet,
        });
    }

    handleGetCorrelationTrendChartData(data) {
        let chartSet = {
            type: 'correlationTrendChart',
            tooltip: true,
        };
        if (data.chartSet) {
            chartSet = Object.assign({}, data.chartSet, chartSet);
        }
        this.setState({
            chartData: data.metricSet,
            chartSet: chartSet,
        });
    }

    handleSelectChartChange(value) {
        const { chartType } = this.state;
        if (chartType != value) {
            this.setState({
                chartType: value,
                modelId: undefined,
                chartData: null,
                chartSet: null,
                title: undefined,
            });
        }
    }

    handleSelectPartIdChange(value) {
        this.setState({
            modelId: value ? parseInt(value, 10) : value,
        });
    }

    handleSettingChartOk() {
        const { onChange, onShowModal, data, lang } = this.props;
        const { chartData, title, modelId, chartSet, chartType } = this.state;
        if (onChange && chartData) {
            let setData = { chartData, chartSet, title, modelId, chartType };
            const { dimensionName } = chartSet || {};
            if (!title) {
                setData.temporaryTitle = this.reSetChartTitleByType(title, chartType, dimensionName);
            }
            if (data) {
                setData = Object.assign({}, data, setData);
            }
            onChange(setData);
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleSettingCancel() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }

    reSetChartTitleByType(title, chartType, dimensionName) {
        const { lang } = this.props;
        let newTitle = title;
        if (!title) {
            let name = '';
            switch (chartType) {
                case 'tendency':
                    name = lang.tendencyChart;
                    break;
                case 'histogram':
                    name = lang.histogramChart;
                    break;
                case 'control':
                    name = lang.controlChart;
                    break;
                case 'skeleton':
                    name = lang.skeletonChart;
                    break;
                case 'qualificationRate':
                    name = lang.percentageOfPassReport;
                    break;
                case 'sixSigma':
                    name = lang.sixSigmaReport;
                    break;
                case 'cpCpk':
                    name = lang.cpCpkReport;
                    break;
                case 'cii':
                    name = lang.ciiReport;
                    break;
                case 'pareto':
                    name = lang.paretoChart;
                    break;
                case 'correlationTrendChart':
                    name = lang.correlationTrendChart;
                    break;
            }
            if (name) {
                if (dimensionName) {
                    newTitle = name + ': ' + dimensionName;
                } else {
                    newTitle = name + ': ' + new Date().getTime();
                }
            }
        }
        return newTitle;
    }

    getPartsList() {
        const { parts } = this.props;
        const partsList = [];
        parts &&
            parts.forEach((part) => {
                partsList.push({
                    key: part.get('id'),
                    name: part.get('name'),
                });
            });
        return partsList;
    }
}

export default reduxUtility.connectComponent({
    component: SetDescriptionChartModal,
    stateProps: ['lang', 'parts'],
    actionProps: [],
});
