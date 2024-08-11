/**
 * Created by benyue.liu on 2017/5/18.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import * as chartUtility from '../../utilities/chartUtility';
import * as objectUtility from '../../utilities/objectUtility';
import * as histogramApi from '../../apis/histogramApi';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class HistogramChart extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isLoading: false,
        };
    }

    render() {
        const { componentState, lang, params, config, dataSource } = this.props;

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

        const { borderWidth, borderType, borderColor } = config || {};
        let borderStyle = null;
        if (borderWidth && borderColor) {
            borderStyle = {
                border: `${borderWidth}px ${borderType} ${borderColor}`,
            };
        }

        if (componentState == 'export') {
            return <div ref="histogramChart" className="v-report-chart v-background-color-white" style={borderStyle} />;
        }

        return (
            <div className="v-report-chart v-background-color-white" style={borderStyle}>
                <LoadingControl isLoading={isLoading} />
                <DefaultContentPromptControl isShow={!dataSource && !isLoading} title={lang.histogramChart} subTitle={subTitle} />
                <div ref="histogramChart" className={chartClassName} />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { onLoaded, componentState, dataStatus } = this.props;

        if (dataStatus != null && dataStatus != 100) {
            if (componentState != 'archived') {
                this.setHistogramChart();
            }

            if (componentState == 'export' || componentState == 'archived') {
                onLoaded && onLoaded();
            }
            return;
        }
        this.getHistogramData();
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
        const { onLoaded, componentState, params, config, isMoving, dataSource, dataStatus } = this.props;
        const isUpdateData = !objectUtility.isEqualObj(params, nextProps.params);
        if (isUpdateData) {
            this.getHistogramData();
        }

        if (componentState != 'archived') {
            const isUpdateChart = dataSource != nextProps.dataSource || isMoving != nextProps.isMoving || !objectUtility.isEqualObj(config, nextProps.config);
            if (isUpdateChart) {
                this.setHistogramChart();
            }
        }

        if (componentState == 'export' || componentState == 'archived') {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                onLoaded && onLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    setHistogramChart() {
        const { lang, params, isMoving, dataSource } = this.props;
        const chartSet = Object.assign({}, params, { lang, isShowTooltip: !isMoving });
        const option = chartUtility.setHistogramChart(dataSource, chartSet);
        this.myChart && rendererUtility.disposeChart(this.myChart);
        this.myChart = rendererUtility.renderChart(this.refs.histogramChart);
        this.myChart.setOption(option);
    }

    getHistogramData() {
        const { onDataRequest, setError } = this.props;
        const options = this.setRequestArgs();
        if (!options) {
            onDataRequest && onDataRequest(null, 600);
            return null;
        }
        onDataRequest && onDataRequest(null, 100);
        histogramApi
            .getHistogramData(options)
            .then(({ response, body }) => {
                if (this.isMountedFlag) {
                    onDataRequest && onDataRequest(body.histogram, 200);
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
                dimensionId: parseInt(dimensionId, 10),
            };
        }
        return options;
    }
}

export default reduxUtility.connectComponent({
    component: HistogramChart,
    stateProps: ['lang'],
    actionProps: ['setError'],
});
