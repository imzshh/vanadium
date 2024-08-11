/**
 * Created by jianglei on 2016/4/5.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtop from '../utilities/webtopUtility';

import CpPpReportChart from '../components/CpPpReportChart';
import ReportTimeTypeForm from '../components/ReportTimeTypeForm';
import TimeAndShowFormatterForm from '../components/TimeAndShowFormatterForm';
import SixSigmaLimitSettingCard from '../components/SixSigmaLimitSettingCard';
import ShowFormatterCard from '../components/ShowFormatterCard';
import RegionSelectCard from '../components/RegionSelectCard';
import LoadingControl from 'LoadingControl';

import * as dimensionRangeStatisticsApi from '../apis/dimensionRangeStatisticsApi';

import { Button, Radio, Checkbox, Card, message } from 'antd';
const RadioGroup = Radio.Group;
const RadioButton = Radio.Button;
const CheckboxGroup = Checkbox.Group;

class CpPpPage extends Component {
    constructor(props) {
        super(props);
        let cacheParams = webtop.getLocalStorageItem('cpPpPage');
        const { reportDurationType, timeFrom, timeTo, subTimeFrom, subTimeTo, stackedBarDisplayType, statisticPeriodType } =
            (cacheParams && webtop.jsonParse(cacheParams)) || {};
        this.state = {
            isLoading: false,
            timeFrom: timeFrom || new Date(),
            timeTo: timeTo || undefined,
            subTimeFrom: subTimeFrom || undefined,
            subTimeTo: subTimeTo || undefined,
            statisticPeriodType: statisticPeriodType || 1,
            stackedBarDisplayType: stackedBarDisplayType || '1',
            reportDurationType: reportDurationType || 2,
            reportStatType: 'Cp',
            isLabel: true,
            spec: 1,
            reject: 1.33,
            reportChartData: null,
            subChartData: null,
            selectedRegionId: null,
        };
    }

    render() {
        const { lang } = this.props;
        const { regionId, partId } = this.props.params;
        const {
            reportDurationType,
            reportStatType,
            stackedBarDisplayType,
            timeFrom,
            timeTo,
            statisticPeriodType,
            reportChartData,
            isLabel,
            subChartData,
            spec,
            reject,
            isLoading,
            selectedRegionId,
        } = this.state;
        const { parts, setError, getModelDetailRequest } = this.props;
        const model = parts && partId && parts.getById(partId);
        let regions;
        console.log('props', this.props);
        if (model) {
            regions = model.get('regions');
            if (!regions) {
                getModelDetailRequest({ modelId: partId });
            }
        }
        let showFormatter = stackedBarDisplayType == '1' ? 'percentage' : 'number';

        let data = {
            timeFrom: timeFrom,
            timeTo: timeTo,
            showType: reportDurationType == 16 ? statisticPeriodType : reportDurationType,
        };
        const chartSet = {
            reportStatType: reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType,
            isLabel: isLabel,
            showFormatter,
            statisticPeriodType: reportDurationType,
            showType: reportDurationType == 16 ? statisticPeriodType : reportDurationType,
            spec,
            reject,
        };

        const exportUrl = `/export/CpPpExport?TimeFrom=${timeFrom}&timeTo=${timeTo}&StatisticPeriodType=${statisticPeriodType}
                        &ReportDurationType=${reportDurationType}&StackedBarDisplayType=${stackedBarDisplayType}&ReportStatType=${reportStatType}
                        &PartId=${partId}&RegionId=${selectedRegionId}`;

        const cardSwitchHtml = (
            <div className="sixSigmaButton">
                <ShowFormatterCard data={showFormatter} onChange={this.getShowFormatterValue.bind(this)} />
                <SixSigmaLimitSettingCard onChange={this.getChangeCpPpLimitValue.bind(this)} sixSigmaSpec={spec} sixSigmaReject={reject} />
            </div>
        );

        const options = [
            { label: 'X', value: 'x' },
            { label: 'Y', value: 'y' },
            { label: 'Z', value: 'z' },
        ];

        return (
            <div className="v-normal-container">
                <div className="v-part-form-container">
                    <Card title={lang.reportType}>
                        <div className="v-text-center">
                            <ReportTimeTypeForm value={reportDurationType} onChange={this.handlePeriodChanged.bind(this)} />
                        </div>
                    </Card>
                    <Card title={lang.time}>
                        <TimeAndShowFormatterForm type={reportDurationType} data={data} onChange={this.getTimeAndShowFormatterFormData.bind(this)} />
                    </Card>
                    <Card title={lang.paramSelect}>
                        <div className="v-text-center">
                            <RadioGroup value={reportStatType} onChange={this.handleReportIndexesChanged.bind(this)}>
                                <RadioButton key="cp" value="Cp">
                                    CP
                                </RadioButton>
                                <RadioButton key="cpk" value="Cpk">
                                    CPK
                                </RadioButton>
                                <RadioButton key="pp" value="Pp">
                                    PP
                                </RadioButton>
                                <RadioButton key="ppk" value="Ppk">
                                    PPK
                                </RadioButton>
                            </RadioGroup>
                        </div>
                    </Card>
                    <RegionSelectCard regions={regions} selectedRegionId={selectedRegionId} onChange={this.handleSelectedRegionIdChange.bind(this)} />
                    <div className="v-query-btn">
                        <Button type="primary" loading={isLoading} disabled={isLoading} onClick={this.handleQueryClick.bind(this)}>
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
                            <CpPpReportChart chartData={reportChartData} subChartData={subChartData} animation={false} chartSet={chartSet} />
                        </Card>
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        this.requestListCpPpReport();
    }

    componentDidUpdate(nextProps, nextState) {
        const isUpdate = nextProps.params.partId != this.props.params.partId;
        if (isUpdate) {
            this.requestListCpPpReport();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    getChangeCpPpLimitValue(values) {
        this.setState({
            spec: values.sixSigmaSpec,
            reject: values.sixSigmaReject,
        });
    }

    handleIsShowBarLabelChange(e) {
        this.setState({
            isLabel: e.target.checked,
        });
    }

    getShowFormatterValue(e) {
        let stackedBarDisplayType = '0';
        if (e.target.value == 'percentage') {
            stackedBarDisplayType = '1';
        }
        this.setState({
            stackedBarDisplayType: stackedBarDisplayType,
        });
    }

    handlePeriodChanged(value) {
        this.setState({
            reportDurationType: value,
        });
    }

    getTimeAndShowFormatterFormData(data) {
        const { reportDurationType, statisticPeriodType } = this.state;
        this.setState({
            timeFrom: data.timeFrom,
            timeTo: data.timeTo,
            subTimeFrom: data.subTimeFrom,
            subTimeTo: data.subTimeTo,
            statisticPeriodType: reportDurationType != 16 ? statisticPeriodType : data.showType,
        });
    }

    handleReportIndexesChanged(e) {
        this.setState({
            reportStatType: e.target.value,
        });
    }

    handleSelectedRegionIdChange(value) {
        this.setState({
            selectedRegionId: value,
        });
    }

    handleDirectionCheckedChanged(checkedKeys) {
        this.setState({});
    }

    handleQueryClick() {
        const { timeFrom, timeTo, subTimeFrom, subTimeTo, statisticPeriodType, reportDurationType, stackedBarDisplayType } = this.state;
        let data = {
            reportDurationType: reportDurationType,
            timeFrom: timeFrom,
            timeTo: timeTo,
            subTimeFrom: subTimeFrom,
            subTimeTo: subTimeTo,
            statisticPeriodType: statisticPeriodType,
            stackedBarDisplayType: stackedBarDisplayType,
        };
        webtop.setLocalStorageItem('cpPpPage', JSON.stringify(data));
        this.requestListCpPpReport();
    }

    requestListCpPpReport() {
        const { reportDurationType, isLoading } = this.state;
        if (isLoading) {
            return;
        }
        const options = this._handleQuery();
        options &&
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    dimensionRangeStatisticsApi
                        .listDimensionRangeStatistics(options)
                        .then(({ request, body }) => {
                            if (this.isMountedFlag) {
                                const updateStateData = {
                                    reportChartData: body.rangeStatistics,
                                };
                                if (reportDurationType == 16) {
                                    updateStateData.isLoading = false;
                                    updateStateData.subChartData = null;
                                }
                                this.setState(updateStateData);
                            }
                        })
                        .then(() => {
                            if (reportDurationType != 16) {
                                this.requestSubListCpPpReport();
                            }
                        })
                        .catch((err) => {
                            if (this.isMountedFlag) {
                                this.setState({ isLoading: false });
                                this.props.setError(err);
                            }
                        });
                },
            );
    }

    requestSubListCpPpReport() {
        const options = this._handleQuery('sub');
        dimensionRangeStatisticsApi
            .listDimensionRangeStatistics(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    this.setState({
                        isLoading: false,
                        subChartData: body.rangeStatistics,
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

    _handleQuery(level) {
        const { lang } = this.props;
        const { partId, regionId } = this.props.params;
        if (!partId) {
            message.error(lang.noSelectedPart);
            return;
        }
        const { timeFrom, timeTo, reportStatType, statisticPeriodType, reportDurationType, spec, reject, subTimeFrom, subTimeTo } = this.state;
        if (!timeFrom || !timeTo) {
            message.error(lang.noSettingTime);
            return;
        }
        const rangeName = reportStatType ? reportStatType.toLocaleUpperCase() : reportStatType;
        const ranges = [
            {
                name: spec + `>${rangeName}`,
                lower: null,
                includeLower: false,
                upper: spec,
                includeUpper: false,
            },
            {
                name: reject + `>${rangeName}≥` + spec,
                lower: spec || 0,
                includeLower: true,
                upper: reject || 0,
                includeUpper: false,
            },
            {
                name: `${rangeName}≥` + reject,
                lower: reject || 0,
                includeLower: true,
                upper: null,
                includeUpper: false,
            },
        ];
        let periodType = reportDurationType;
        if (reportDurationType == 16) {
            periodType = statisticPeriodType;
        }
        let options = {
            periodType: periodType,
            functionName: reportStatType,
            ranges: ranges,
            timeFrom: timeFrom,
            timeTo: timeTo,
            modelId: partId && parseInt(partId, 10),
            regionId: this.state.selectedRegionId,
            includeTimeTo: true,
        };
        if (level == 'sub') {
            options.periodType = reportDurationType == 2 ? 1 : 2;
            options.timeFrom = subTimeFrom;
            options.timeTo = subTimeTo;
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: CpPpPage,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
