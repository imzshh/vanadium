/**
 * Created by idas on 2016/8/1.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';
import MenuTreeEditBox from '../components/MenuTreeEditBox';
import AddFixtureModal from '../components/AddFixtureModal';
import { message, Modal } from 'antd';

import * as fixtureApi from '../apis/fixtureApi';

function getNavData(url, lang) {
    return [
        {
            id: 'calibrations',
            url: url + 'calibrations',
            name: lang.calibrationRecord,
        },
        {
            id: 'adjustments',
            url: url + 'adjustments',
            name: lang.adjustmentRecord,
        },
        {
            id: 'relatedDimensions',
            url: url + 'relatedDimensions',
            name: lang.relatedDimension,
        },
        {
            id: 'relatedParts',
            url: url + 'relatedParts',
            name: lang.relatedPart,
        },
    ];
}

class FixturesPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            fixtureModalVisible: false,
            isAddFixtureFlag: true,
            fixtures: null,
            fixture: null,
        };
    }

    render() {
        const { routes, lang, params, stations } = this.props;
        const { fixtureModalVisible, fixture, isAddFixtureFlag } = this.state;
        const { stationId, fixtureId } = params;
        let url = this.getUrl();
        const data = getNavData(url, lang);
        let fixtureHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if (fixtureId) {
            fixtureHtml = <div>{this.props.children}</div>;
        }
        let fixtureObj = null,
            fixtures = null,
            fixtureList = [];
        if (stationId && stations) {
            const model = stations.getById(stationId);
            fixtures = model ? model.get('fixtures') : null;
            fixtures &&
                fixtures.forEach((item) => {
                    fixtureList.push({
                        name: item.get('name'),
                        id: item.get('id'),
                    });
                    if (item.get('id') == fixtureId) {
                        fixtureObj = {
                            stationId: item.get('stationId'),
                            name: item.get('name'),
                            id: item.get('id'),
                        };
                    }
                });
        }
        if (isAddFixtureFlag) {
            fixtureObj = null;
        }

        return (
            <div className="v-relative-container">
                <div className="v-fixture-list-container">
                    <MenuTreeEditBox
                        reports={fixtureList}
                        reportId={fixtureId}
                        title={lang.fixture}
                        onAdd={this.handleAddFixture.bind(this)}
                        onEdit={this.handleEditFixture.bind(this)}
                        onDelete={this.handleDeleteFixture.bind(this)}
                        onSelect={this.handleFixtureIdChange.bind(this)}
                    />
                    <AddFixtureModal
                        stationId={stationId}
                        visible={fixtureModalVisible}
                        data={fixtureObj}
                        onCancel={this.handleHideFixtureModal.bind(this)}
                        onChange={this.handleGetFixture.bind(this)}
                    />
                </div>
                <div className="v-fixture-children-page">
                    <ThreeLevelNav data={data} routes={routes} context={this.context} params={fixtureId} />
                    <div className="v-three-nav-page">{this.props.children}</div>
                </div>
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
        this.isMountedFlag = true;
        this.getFixturesListRequest();
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    componentDidUpdate(nextProps) {
        const { stations } = this.props;
        const { stationId } = this.props.params;
        if (stationId != nextProps.params.stationId || stations != nextProps.stations) {
            this.getFixturesListRequest();
        }
    }

    handleHideFixtureModal() {
        this.setState({
            fixtureModalVisible: false,
        });
    }

    handleAddFixture() {
        this.setState({
            fixtureModalVisible: true,
            isAddFixtureFlag: true,
        });
    }

    handleEditFixture() {
        const { lang } = this.props;
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            this.setState({
                fixtureModalVisible: true,
                isAddFixtureFlag: false,
            });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    handleDeleteFixture() {
        const { lang } = this.props;
        const { fixtureId } = this.props.params;
        Modal.confirm({
            title: lang.sureDeleteCurrentFixture,
            onOk: () => {
                this.deleteFixtureRequest(fixtureId);
            },
            onCancel() {},
        });
    }

    handleFixtureIdChange(obj) {
        const { routes } = this.props;
        const { stationId } = this.props.params;
        let url = `/stations/${stationId}/fixtures/${obj.key}`;
        if (routes.length > 3) {
            url = url + `/${routes[3].path}`;
        }
        stationId && this.context.router.push(url);
    }

    handleGetFixture(obj) {
        const { isAddFixtureFlag } = this.state;
        if (obj) {
            let fixture = {
                name: obj.name,
                id: obj.id,
            };
            if (isAddFixtureFlag) {
                this.createFixtureRequest(fixture);
            } else {
                this.editFixtureRequest(fixture);
            }
        }
    }

    getUrl() {
        const { stationId, fixtureId } = this.props.params;
        let url = `/stations/`;
        if (stationId) {
            url = url + `${stationId}/fixtures/`;
            if (fixtureId) {
                url = url + `${fixtureId}/`;
            }
        }
        return url;
    }

    getFixturesListRequest() {
        const { stationId } = this.props.params;
        reduxUtility.getFixturesByStationId(stationId, this.props);
    }

    createFixtureRequest(fixture) {
        const { lang, setError, listFixturesRequest } = this.props;
        if (fixture) {
            const { stationId } = this.props.params;
            const options = {
                fixture: {
                    stationId: parseInt(stationId, 10),
                    name: fixture.name,
                },
            };
            fixtureApi
                .createFixture(options)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            fixtureModalVisible: false,
                        });
                        message.success(lang.addSuccessfully);
                    }
                })
                .then(() => {
                    stationId && listFixturesRequest(stationId);
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        setError(err);
                    }
                });
        }
    }

    editFixtureRequest(fixture) {
        const { lang, setError, listFixturesRequest } = this.props;
        if (fixture) {
            const { stationId } = this.props.params;
            const options = {
                fixtureId: fixture.id,
                fixture: {
                    id: fixture.id ? parseInt(fixture.id, 10) : fixture.id,
                    stationId: parseInt(stationId, 10),
                    name: fixture.name,
                },
            };
            fixtureApi
                .editFixture(options)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        this.setState({
                            fixtureModalVisible: false,
                        });
                        message.success(lang.editSuccessfully);
                    }
                })
                .then(() => {
                    stationId && listFixturesRequest(stationId);
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        setError(err);
                    }
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    deleteFixtureRequest(fixtureId) {
        const { lang, setError, listFixturesRequest } = this.props;
        const { stationId } = this.props.params;
        if (fixtureId) {
            fixtureApi
                .deleteFixture(fixtureId)
                .then(({ request, body }) => {
                    if (this.isMountedFlag) {
                        message.success(lang.deletedSuccessfully);
                    }
                })
                .then(() => {
                    stationId && listFixturesRequest(stationId);
                })
                .catch((err) => {
                    if (this.isMountedFlag) {
                        setError(err);
                    }
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }
}

FixturesPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: FixturesPage,
    stateProps: ['lang', 'appState', 'fixtures', 'stations'],
    actionProps: ['setError', 'listFixturesRequest'],
});
