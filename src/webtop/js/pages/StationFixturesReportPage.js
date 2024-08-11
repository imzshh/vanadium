/**
 * Created by idas on 2016/8/1.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import { Menu, Button, Input, Modal, message } from 'antd';
const confirm = Modal.confirm;

import * as reportApi from '../apis/reportApi';

class StationFixturesReportPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: null,
        };
    }

    render() {
        const { lang, stationsReports, appState } = this.props;
        const { searchValue } = this.state;
        const { stationReportId, stationId } = this.props.params;
        let showList = [],
            reportObj = null;
        if (stationsReports) {
            let list = [].concat(stationsReports);
            list.forEach((item) => {
                if (stationReportId == item.id) {
                    reportObj = item;
                }
                if (searchValue) {
                    let name = item.name.toUpperCase();
                    let valueUp = searchValue.toUpperCase();
                    if (name.indexOf(valueUp) != -1 || stationReportId == item.id) {
                        showList.push(item);
                    }
                } else {
                    showList.push(item);
                }
            });
        }
        const loopMenu = (data) =>
            data.map((item) => {
                return <Menu.Item key={item.id}>{item.name}</Menu.Item>;
            });

        let btnDisabled = true;
        const isAdmin = webtopUtility.isAdminUser(appState);
        const sysPermission = webtopUtility.getSystemPermissions(appState);
        if (isAdmin || sysPermission['DeviceReport']) {
            btnDisabled = false;
        }
        return (
            <div className="v-relative-container">
                {stationId ? (
                    <div className="v-fixture-chart-left-nav">
                        <div className="v-station-chart-add-btn">
                            <div className="v-toolbar">
                                <Button onClick={this.handleNewAddStationsChartClick.bind(this)} disabled={btnDisabled}>
                                    {lang.newAdd}
                                </Button>
                                <Button onClick={this.handleEditStationsChartClick.bind(this)} disabled={btnDisabled}>
                                    {lang.edit}
                                </Button>
                                <Button onClick={this.handleDeleteCurrentReport.bind(this)} disabled={btnDisabled}>
                                    {lang.delete}
                                </Button>
                            </div>
                        </div>
                        <div className="v-station-chart-search-input">
                            <Input
                                id="largeInput"
                                size="large"
                                placeholder={lang.query}
                                value={searchValue}
                                className="v-input-no-left-right-border"
                                onChange={this.handleSearchChanged.bind(this)}
                            />
                        </div>
                        <div className="v-station-chart-report-list">
                            {stationsReports && stationsReports.length ? (
                                <Menu selectedKeys={[stationReportId + '']} onClick={this.handleSelectReportId.bind(this)}>
                                    {loopMenu(showList)}
                                </Menu>
                            ) : (
                                <div className="v-no-data-prompt">{lang.noData}</div>
                            )}
                        </div>
                    </div>
                ) : (
                    ''
                )}
                <div className="v-fixture-chart-content">{this.props.children}</div>
            </div>
        );
    }

    componentWillMount() {
        const { appState } = this.props;
        const isLite = webtopUtility.isLiteApp(appState);
        if (isLite) {
            this.context.router.push('/liteInfo');
        }
    }

    componentDidMount() {
        this.getFixtureReportList();
    }

    componentDidUpdate(nextProps) {
        const { stationsReports, routes } = this.props;
        const { stationId, stationReportId } = this.props.params;
        if (stationId != nextProps.params.stationId && stationId) {
            this.getFixtureReportList();
        }
        const oldReports = nextProps.stationsReports;
        if (stationsReports != oldReports) {
            if (stationsReports && oldReports && stationsReports.length < oldReports.length) {
                const url = `/stations/${stationId}/stationFixturesReport`;
                stationId && this.context.router.push(url);
            } else {
                if (stationsReports && stationsReports.length) {
                    this.routePush(stationsReports[0].id);
                }
            }
        } else {
            if (stationsReports && stationsReports.length) {
                if (!stationReportId) {
                    if (routes.length == 4 && routes[3].path == 'new') {
                        return;
                    }
                    this.routePush(stationsReports[0].id);
                }
            }
        }
    }

    handleNewAddStationsChartClick() {
        const { stationId } = this.props.params;
        let url = `/stations/${stationId}/stationFixturesReport/new`;
        this.context.router.push(url);
    }

    handleEditStationsChartClick() {
        const { stationId, stationReportId } = this.props.params;
        if (stationReportId) {
            let url = `/stations/${stationId}/stationFixturesReport/${stationReportId}/edit`;
            this.context.router.push(url);
        }
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handleSelectReportId(e) {
        this.handleReportIdChange(e.key);
    }

    handleReportIdChange(reportId) {
        const { stationReportId, stationId } = this.props.params;
        if (stationReportId != reportId) {
            let url = `/stations/${stationId}/stationFixturesReport/${reportId}`;
            this.context.router.push(url);
        }
    }

    getFixtureReportList() {
        const { stationId } = this.props.params;
        const options = {
            targetType: 'station',
            targetId: stationId,
            category: 'StationFixturesReport',
        };
        this.props.listStationsReportsRequest(options);
    }

    handleDeleteCurrentReport() {
        const { stationReportId } = this.props.params;
        const { lang } = this.props;
        if (!stationReportId) {
            message.error(lang.noSelectedFrockChart);
            return;
        }
        confirm({
            title: lang.sureDeleteCurrentStationChart,
            onOk: () => {
                reportApi
                    .deleteReportById(stationReportId)
                    .then(({ request, body }) => {
                        this.getFixtureReportList();
                    })
                    .catch((err) => {
                        this.props.setError(err);
                    });
            },
            onCancel: () => {},
        });
    }

    routePush(reportId) {
        const { routes } = this.props;
        const { stationReportId, stationId } = this.props.params;
        if (!stationId) {
            return;
        }
        if (!stationReportId) {
            let url = `/stations/${stationId}/stationFixturesReport`;
            if (routes.length == 3) {
                url = url + `/${reportId}`;
            } else if (routes.length == 4) {
                let fourRoute = routes[3].path;
                if (fourRoute == 'new') {
                    url = url + '/new';
                } else {
                    url = url + `/${reportId}`;
                }
            }
            this.context.router.push(url);
        }
    }
}

StationFixturesReportPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: StationFixturesReportPage,
    stateProps: ['lang', 'appState', 'stationsReports'],
    actionProps: ['setError', 'listStationsReportsRequest'],
});
