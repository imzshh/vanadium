/**
 * Created by benyue.liu on 2016/9/7.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as pathUtility from '../utilities/pathUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Spin } from 'antd';

import * as fixtureChartApi from '../apis/fixtureChartApi';
import * as reportApi from '../apis/reportApi';
import CanvasGlineChart from '../components/CanvasGlineChart';
import FixtureSummariesTable from '../components/FixtureSummariesTable';
import PointNoteBox from '../components/PointNoteBox';

class ViewStationChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportData: null,
            fixtureSummaries: null,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang } = this.props;
        const { reportData, fixtureSummaries, isLoadingFlag } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-init-loading">
                    {lang.pleaseWaitLoadingData} <Spin />
                </div>
            );
        }
        let lineOptions = [],
            tableOptions = [],
            imgOptions = [],
            noteOptions = [];
        let chartHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if (reportData && fixtureSummaries) {
            let components = reportData.detail.components;
            if (components) {
                components.forEach((component) => {
                    if (component.componentType == 'FixtureStatusInfo') {
                        let tableStyle = {
                            position: 'absolute',
                            top: component.top,
                            left: component.left,
                            width: component.width,
                            height: component.height,
                        };
                        let fixtureSummary = this.getFixtureSummary(component.componentConfig.fixtureId, fixtureSummaries);
                        let tableHtml = (
                            <FixtureSummariesTable
                                key={component.id}
                                style={tableStyle}
                                fixtureSummary={fixtureSummary}
                                onClick={this.handleViewFixtureMessage.bind(this)}
                            />
                        );
                        tableOptions.push(tableHtml);
                    } else if (component.componentType == 'PartPicture') {
                        let imgUrl = pathUtility.parseImgUrl(component.componentConfig.imageData);
                        let imgStyle = {
                            position: 'absolute',
                            left: component.left,
                            top: component.top,
                            width: component.width,
                            height: component.height,
                        };
                        let imgHtml = <img key={component.id} src={imgUrl} alt="" style={imgStyle} />;
                        imgOptions.push(imgHtml);
                    } else if (component.componentType == 'Line') {
                        let lineStyle = {
                            position: 'absolute',
                            top: component.top,
                            left: component.left,
                            width: component.width,
                            height: component.height,
                        };
                        let lineHtml = <CanvasGlineChart key={component.id} style={lineStyle} data={component.componentConfig} />;
                        lineOptions.push(lineHtml);
                    } else if (component.componentType == 'Note') {
                        const config = component.componentConfig;
                        const noteStyle = {
                            position: 'absolute',
                            left: component.left,
                            top: component.top,
                            width: component.width,
                            height: component.height,
                            fontSize: config.fontSize || 'inherit',
                            fontStyle: config.fontStyle || 0,
                            border: '1px solid #d9d9d9',
                            color: `rgba(${config.r},${config.g},${config.b},${config.a})`,
                        };
                        const text = config.text;
                        const noteHtml = <PointNoteBox key={component.id} style={noteStyle} text={text} fontName={config.fontName} />;
                        noteOptions.push(noteHtml);
                    }
                });
                chartHtml = (
                    <div>
                        {tableOptions}
                        {imgOptions}
                        {lineOptions}
                        {noteOptions}
                    </div>
                );
            }
        }
        return chartHtml;
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { stationReportId } = this.props.params;
        if (stationReportId) {
            this.getFixtureReportData(stationReportId);
        }
    }

    componentWillReceiveProps(nextProps) {
        const { stationReportId } = nextProps.params;
        if (stationReportId != this.props.params.stationReportId && stationReportId) {
            this.getFixtureReportData(stationReportId);
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleViewFixtureMessage(fixtureId) {
        if (fixtureId) {
            const { stationId } = this.props.params;
            let url = `/stations/${stationId}/fixtures/${fixtureId}/calibrations`;
            this.context.router.push(url);
        }
    }

    getFixtureSummary(fixtureId, fixtureSummaries) {
        let fixtureSummary = null;
        if (fixtureSummaries) {
            fixtureSummaries.forEach((item) => {
                if (fixtureId == item.id) {
                    fixtureSummary = item;
                }
            });
        }
        return fixtureSummary;
    }

    getFixtureIds(components) {
        let fixtureIds = [];
        if (components) {
            components.forEach((component) => {
                if (component.componentType == 'FixtureStatusInfo') {
                    if (component.componentConfig.fixtureId || component.componentConfig.fixtureId == 0) {
                        fixtureIds.push(component.componentConfig.fixtureId);
                    }
                }
            });
        }
        return fixtureIds;
    }

    getFixtureReportData(id) {
        let fixtureIds = null;
        reportApi
            .getReportById(id)
            .then(({ request, body }) => {
                let reportData = body.report;
                if (reportData.detail) {
                    fixtureIds = this.getFixtureIds(reportData.detail.components);
                }
                if (this.isMountedFlag) {
                    this.setState({
                        reportData: body.report,
                    });
                }
            })
            .then(() => {
                if (fixtureIds && fixtureIds.length) {
                    this.getFixtureSummaries(fixtureIds);
                }
            })
            .catch((err) => {
                this.props.setError(err);
            });
    }

    getFixtureSummaries(fixtureIds) {
        this.setState(
            {
                isLoadingFlag: true,
            },
            () => {
                let options = {
                    fixtureIds: fixtureIds,
                };
                fixtureChartApi
                    .getFixtureSummaries(options)
                    .then(({ request, body }) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                fixtureSummaries: body.fixtureSummaries,
                                isLoadingFlag: false,
                            });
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

ViewStationChartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: ViewStationChartPage,
    stateProps: ['lang', 'appState'],
    actionProps: ['setError'],
});
