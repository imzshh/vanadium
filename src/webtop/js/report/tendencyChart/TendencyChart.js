/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as metricSetApi from '../../apis/metricSetApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class TendencyChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { params, chartConfig, componentState, dataSource, lang } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { isLoading } = this.state;
        const { dimensionId, timeFrom, timeTo, limit, codes } = params || {};
        const chartClassName = isLoading || !dataSource ? 'v-hide-div' : 'v-report-chart';

        let subTitle = '';
        if (!((timeFrom && timeTo) || limit || codes)) {
            subTitle = lang.noSelectedSamples;
        }
        if (!dimensionId) {
            subTitle = lang.noPointSelect;
        }

        const { borderWidth, borderType, borderColor } = chartConfig || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return <div ref="tendencyChart" className="v-report-chart v-background-color-white" style={borderStyle}></div>;
        }

        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.tendencyChart} subTitle={subTitle} />
                <div ref="tendencyChart" className={chartClassName} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus, chartConfig } = this.props;

        const { DataSourceName } = chartConfig || {};
        this.setLoadDataTimeout();

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setTendencyChart();
            }
            if (componentState == 'archived' || componentState == 'export') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
            return;
        }
        !DataSourceName && this.listMetricsRequest();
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
        const { DataSourceName } = chartConfig || {};
        const nextConfig = nextProps.chartConfig || {};
        let isUpdateData = !objectUtility.isEqualObj(params, nextProps.params) || DataSourceName != nextConfig.DataSourceName;
        if (!DataSourceName && isUpdateData) {
            this.listMetricsRequest();
        }

        if (componentState != 'archived') {
            let isUpdateChart =
                dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(chartConfig, nextProps.chartConfig);
            if (isUpdateChart) {
                this.setTendencyChart();
            }
        }

        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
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

    setTendencyChart() {
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.tendencyChart);
        const { lang, params, dataSource, chartConfig, isMoving } = this.props;
        const chartSet = Object.assign({}, params, chartConfig, { lang, isShowTooltip: !isMoving });
        const option = chartUtility.setMetricChart(dataSource, chartSet);
        this.myChart.setOption(option);
    }

    listMetricsRequest() {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestArgs();
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        onDataRequest && onDataRequest(null, 100);
        metricSetApi
            .getDimensionMetricSet(options)
            .then(({ request, body }) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(body.metricSet, 200);
                }
            })
            .catch((err) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(null, 400);
                    setError(err);
                }
            });
    }

    setRequestArgs() {
        const { dimensionId, timeFrom, timeTo, codes, limit } = this.props.params || {};
        let options = null;
        if (dimensionId && ((timeFrom && timeTo) || limit || codes)) {
            options = {
                timeFrom: timeFrom,
                timeTo: timeTo,
                codes: codes,
                limit: limit,
                dimensionIds: [parseInt(dimensionId, 10)],
                includeDimensionStatistic: true,
            };
        }
        return options;
    }
}
export default reduxUtility.connectComponent({
    component: TendencyChart,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
