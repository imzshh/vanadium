/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, { Component } from 'react';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as ciiApi from '../../apis/ciiApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class CIIChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { componentState, lang, params, dataSource, chartConfig } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { partId, timeFrom, timeTo } = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

        let subTitle = '';
        if (!(timeFrom && timeTo)) {
            subTitle = lang.noTimeIntervalIsSet;
        }
        if (!partId) {
            subTitle = lang.noSelectedPart;
        }

        let chartBorder = null;
        const { borderWidth, borderType, borderColor } = chartConfig || {};
        if (borderWidth && borderColor) {
            chartBorder = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return <div ref="ciiChart" className="v-report-chart v-background-color-white" style={chartBorder} />;
        }

        return (
            <div className="v-report-chart v-background-color-white" style={chartBorder}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.ciiReport} subTitle={subTitle} />
                <div ref="ciiChart" className={chartClassName} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus } = this.props;

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setCIIChart();
            }

            if (componentState == 'archived' || componentState == 'export') {
                onLoaded && onLoaded();
            }
            return;
        }
        this.getCIIChartData();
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

    componentDidUpdate(nextProps, nextState) {
        const { onLoaded, componentState, params, chartConfig, dataSource, dataStatus, isMoving } = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params, nextProps.params);
        if (isUpdateData) {
            this.getCIIChartData();
        }

        if (componentState != 'archived') {
            const isUpdateChart =
                dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);
            if (isUpdateChart) {
                this.setCIIChart();
            }
        }

        if (componentState == 'archived' || componentState == 'export') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setCIIChart() {
        const { lang, params, chartConfig, dataSource, isMoving } = this.props;
        const { isLoading } = this.state;
        if (isLoading) {
            return false;
        }
        const chartSet = Object.assign({}, params, chartConfig, { lang, isShowTooltip: !isMoving });
        const option = chartUtility.setCIIChart(dataSource, chartSet);
        this.ciiChart && rendererUtility.disposeChart(this.ciiChart);
        this.ciiChart = rendererUtility.renderChart(this.refs.ciiChart);
        this.ciiChart.setOption(option);
    }

    getCIIChartData() {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestAgs();
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        onDataRequest && onDataRequest(null, 100);
        ciiApi
            .getCiiReport(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(body.statistics, 200);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(null, 400);
                    setError(err);
                }
            });
    }

    setRequestAgs() {
        let { partId, timeFrom, timeTo, statisticPeriodType } = this.props.params || {};
        if (statisticPeriodType) {
            statisticPeriodType = parseInt(statisticPeriodType, 10);
        }
        let options = null;
        if (partId && timeFrom && timeTo) {
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                statisticPeriodType: statisticPeriodType,
                modelId: partId,
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: CIIChart,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
