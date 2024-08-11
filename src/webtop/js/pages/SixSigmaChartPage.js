/**
 * Created by Administrator on 2016/6/6 0006.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import SixSigmaChart from '../components/SixSigmaChart';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';
import RegionSelectCard from '../components/RegionSelectCard';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import { Button, Card } from 'antd';

import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

class SixSigmaChartPage extends Component {
    constructor(props) {
        super(props);
        let sixSigmaChartParams = webtop.getLocalStorageItem('sixSigmaChartPage');
        const { statisticPeriodType, timeFrom, timeTo, subTimeFrom, subTimeTo, sixSigmaSpec, sixSigmaReject, showType, showFormatter } =
            (sixSigmaChartParams && webtop.jsonParse(sixSigmaChartParams)) || {};

        this.state = {
            statisticPeriodType: statisticPeriodType || 2,
            timeFrom: timeFrom || undefined,
            timeTo: timeTo || undefined,
            subTimeFrom: subTimeFrom || undefined,
            subTimeTo: subTimeTo || undefined,
            showType: showType || 1,
            showFormatter: showFormatter || 'percentage',
            sixSigmaSpec: sixSigmaSpec || 3,
            sixSigmaReject: sixSigmaReject || 4,
            chartsData: [],
            subChartsData: [],
            isLoading: false,
            selectedRegionId: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { partId } = this.props.params;
        let {
            chartsData,
            subChartsData,
            statisticPeriodType,
            timeFrom,
            timeTo,
            showType,
            showFormatter,
            sixSigmaSpec,
            sixSigmaReject,
            isLoading,
            subTimeFrom,
            subTimeTo,
            selectedRegionId,
        } = this.state;
        const { parts, setError, getModelDetailRequest } = this.props;
        const model = parts && partId && parts.getById(partId);
        let regions;
        if (model) {
            regions = model.get('regions');
            if (!regions) {
                getModelDetailRequest({ modelId: partId });
            }
        }
        let type = statisticPeriodType;
        if (statisticPeriodType == 16 || statisticPeriodType == 'any') {
            type = showType;
        }
        let formatter = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType,
        };
        const chartSet = {
            showFormatter: showFormatter,
            showType: type,
            statisticPeriodType: statisticPeriodType,
            sixSigmaSpec: sixSigmaSpec,
            sixSigmaReject: sixSigmaReject,
        };

        const exportUrl = `/export/SixSigmaChartExport?PartId=${partId}&RegionId=${selectedRegionId}&statisticPeriodType=${statisticPeriodType}
                        &showType=${showType}&SubTimeTo=${subTimeTo}&SubTimeFrom=${subTimeFrom}&timeTo=${timeTo}
                        &Timefrom=${timeFrom}&SixSigmaSpec=${sixSigmaSpec}&SixSigmaReject=${sixSigmaReject}`;

        const cardSwitchHtml = (
            <div className="sixSigmaButton">
                <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)} />
                <SixSigmaLimitSettingCard onChange={this.getChangeValue.bind(this)} sixSigmaSpec={sixSigmaSpec} sixSigmaReject={sixSigmaReject} />
            </div>
        );

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <Card title={lang.reportType}>
                        <div className="v-text-center">
                            <ReportTimeTypeForm value={statisticPeriodType} onChange={this.getReportTimeTypeForm.bind(this)} />
                        </div>
                    </Card>
                    <Card title={lang.time}>
                        <TimeAndShowFormatterForm type={statisticPeriodType} data={formatter} onChange={this.getTimeAndShowFormatterFormData.bind(this)} />
                    </Card>
                    <RegionSelectCard regions={regions} selectedRegionId={selectedRegionId} onChange={this.handleSelectedRegionIdChange.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} onClick={this.handleQuery.bind(this)}>
                            {lang.query}
                        </Button>
                    </div>
                </div>
                <div className="v-part-chart-container">
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} />
                    ) : (
                        // <Card title={cardSwitchHtml} extra={<a href={exportUrl}>{lang.export}</a>}>
                        <Card title={cardSwitchHtml}>
                            <SixSigmaChart chartData={chartsData} subChartData={subChartsData} chartSet={chartSet} animation={false} />
                        </Card>
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { timeTo } = this.state;
        if (timeTo) {
            this.getSixSigmasData();
        }
    }

    componentDidUpdate(nextProps, nextState) {
        let isUpdate = nextProps.params.partId != this.props.params.partId;
        if (isUpdate) {
            this.getSixSigmasData();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getChangeValue(values) {
        this.setState({
            sixSigmaSpec: values.sixSigmaSpec,
            sixSigmaReject: values.sixSigmaReject,
        });
    }

    handleSelectedRegionIdChange(value) {
        this.setState({
            selectedRegionId: value,
        });
    }

    getShowFormatterValue(e) {
        this.setState({
            showFormatter: e.target.value,
        });
    }

    getReportTimeTypeForm(value) {
        this.setState({
            statisticPeriodType: value,
        });
    }

    getTimeAndShowFormatterFormData(values) {
        const { statisticPeriodType, showType } = this.state;
        this.setState({
            timeFrom: values.timeFrom,
            timeTo: values.timeTo,
            showType: statisticPeriodType != 16 ? showType : values.showType,
            subTimeFrom: values.subTimeFrom,
            subTimeTo: values.subTimeTo,
        });
    }

    handleQuery() {
        let { timeFrom, timeTo, subTimeFrom, subTimeTo, showType, statisticPeriodType, showFormatter, sixSigmaSpec, sixSigmaReject } = this.state;
        let data = {
            statisticPeriodType: statisticPeriodType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: showType,
            showFormatter: showFormatter,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo,
            sixSigmaSpec: sixSigmaSpec,
            sixSigmaReject: sixSigmaReject,
        };
        webtop.setLocalStorageItem('sixSigmaChartPage', JSON.stringify(data));
        this.getSixSigmasData();
    }

    setRequestParams(level) {
        let { partId, regionId } = this.props.params;
        if (!partId) {
            return;
        }
        let { showType, statisticPeriodType, timeFrom, timeTo, sixSigmaSpec, sixSigmaReject, subTimeFrom, subTimeTo } = this.state;
        const type = statisticPeriodType == 16 ? showType : statisticPeriodType;
        const ranges = [
            {
                name: sixSigmaSpec + '>6σ',
                lower: null,
                includeLower: false,
                upper: sixSigmaSpec,
                includeUpper: false,
            },
            {
                name: sixSigmaReject + '>6σ≥' + sixSigmaSpec,
                lower: sixSigmaSpec || 0,
                includeLower: true,
                upper: sixSigmaReject || 0,
                includeUpper: false,
            },
            {
                name: '6σ≥' + sixSigmaReject,
                lower: sixSigmaReject || 0,
                includeLower: true,
                upper: null,
                includeUpper: false,
            },
        ];
        let options = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId,
            regionId: this.state.selectedRegionId,
            periodType: type,
            functionName: 'SixSigma',
            dimensionCategories: [],
            includeTimeTo: true,
            ranges: ranges,
        };
        if (level == 'sub') {
            options.periodType = statisticPeriodType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }

    getSixSigmasData() {
        if (this.state.isLoading) {
            return false;
        }
        const { statisticPeriodType } = this.state;
        const options = this.setRequestParams();
        if (!options.timeFrom || !options.timeTo) {
            return;
        }
        this.setState(
            {
                isLoading: true,
            },
            () => {
                this.requestSixSigmaData(options, statisticPeriodType);
            },
        );
    }

    requestSixSigmaData(options, periodType) {
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    const updateStateChartData = {
                        chartsData: body.rangeStatistics,
                    };
                    if (periodType == 16) {
                        updateStateChartData.isLoading = false;
                        updateStateChartData.subChartsData = null;
                    }
                    this.setState(updateStateChartData);
                }
            })
            .then(() => {
                if (periodType != 16) {
                    this.getSubSixSigmasData();
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({ isLoading: false });
                    this.props.setError(err);
                }
            });
    }

    getSubSixSigmasData() {
        const subOptions = this.setRequestParams('sub');
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(subOptions)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        subChartsData: body.rangeStatistics,
                        isLoading: false,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    this.setState({ isLoading: false });
                    this.props.setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: SixSigmaChartPage,
    stateProps: ['appState', 'lang', 'parts', 'regions'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
