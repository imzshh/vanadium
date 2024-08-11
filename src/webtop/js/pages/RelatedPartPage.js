/**
 * Created by idas on 2016/7/28.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import RelatedPartAndDimensionTree from '../components/RelatedPartAndDimensionTree';
import SelectPartModal from '../components/SelectPartModal';
import { Button, message, Modal, Spin } from 'antd';
const confirm = Modal.confirm;

import * as relatedApi from '../apis/relatedApi';

class RelatedPartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPartModalVisible: false,
            relatedData: null,
            relatedPartId: null,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang, appState, parts } = this.props;
        const { selectPartModalVisible, relatedData, relatedPartId, isLoadingFlag } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-relative-container">
                    <LoadingControl isLoading={isLoadingFlag} />
                </div>
            );
        }
        const hasRelatedPermission = webtopUtility.hasRelatedPermission(appState);
        const currentPart = relatedPartId && parts.getById(relatedPartId);
        const hasPartPermission = currentPart && webtopUtility.hasPartPermission(appState, currentPart);

        return (
            <div className="v-relative-container">
                <div className="v-fixture-tools">
                    <div className="v-toolbar">
                        <Button onClick={this.handleShowSelectPartModal.bind(this)} disabled={!hasRelatedPermission}>
                            {lang.addRelated}
                        </Button>
                        <Button onClick={this.handleDeleteSelectedRelatedPart.bind(this)} disabled={!hasRelatedPermission}>
                            {lang.cancelRelated}
                        </Button>
                        <Button onClick={this.handleViewPoints.bind(this)} disabled={!hasPartPermission}>
                            {lang.view}
                        </Button>
                    </div>
                    <SelectPartModal
                        title={lang.selectRelatedPart}
                        visible={selectPartModalVisible}
                        onHide={this.handleHideSelectPartModal.bind(this)}
                        onSelected={this.handleGetSelectedPart.bind(this)}
                    />
                </div>
                <div className="v-fixture-content">
                    <RelatedPartAndDimensionTree data={relatedData} partId={relatedPartId} onSelect={this.handleGetSelectedRelatedPart.bind(this)} />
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
        this.getRelatedData();
        const { partGroups, parts, listPartsRequest } = this.props;
        if (!partGroups || !partGroups.count() || !parts || !parts.count()) {
            listPartsRequest();
        }
    }

    componentDidUpdate(nextProps, nextState) {
        const { fixtureId } = nextProps.params;
        if (fixtureId != this.props.params.fixtureId) {
            this.getRelatedData();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleViewPoints() {
        const { relatedPartId } = this.state;
        if (relatedPartId) {
            let url = `/parts/${relatedPartId}/points`;
            this.context.router.push(url);
        } else {
            let { lang } = this.props;
            message.error(lang.noSelectedRelatedPart);
        }
    }

    handleGetSelectedRelatedPart(key) {
        const { relatedPartId } = this.state;
        let partId = null;
        if (key[0]) {
            let part = key[0].split('_');
            if (part[0] == 'part') {
                if (relatedPartId != part[1]) {
                    partId = part[1];
                }
            }
        }
        this.setState({
            relatedPartId: partId,
        });
    }

    handleShowSelectPartModal() {
        this.setState({
            selectPartModalVisible: true,
        });
    }

    handleHideSelectPartModal() {
        this.setState({
            selectPartModalVisible: false,
        });
    }

    handleGetSelectedPart(partId) {
        this.setState(
            {
                selectPartModalVisible: false,
            },
            () => {
                this.putRelatedPart(partId);
            },
        );
    }

    handleDeleteSelectedRelatedPart() {
        const { lang } = this.props;
        const { relatedPartId } = this.state;
        if (relatedPartId) {
            confirm({
                title: lang.sureDeleteSelectedRelatedPart,
                onOk: () => {
                    this.deleteRelatedPart(relatedPartId);
                },
                onCancel: () => {},
            });
        } else {
            message.error(lang.noSelectedRelatedPart);
        }
    }

    putRelatedPart(partId) {
        const { fixtureId } = this.props.params;
        const { lang } = this.props;
        if (fixtureId) {
            relatedApi
                .putRelatedPart({ fixtureId, partId })
                .then(({ request, body }) => {
                    message.success(lang.addSuccessfully);
                })
                .then(() => {
                    this.getRelatedData();
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    deleteRelatedPart(partId) {
        const { fixtureId } = this.props.params;
        const { lang } = this.props;
        if (fixtureId) {
            relatedApi
                .deleteRelatedPart({ fixtureId, partId })
                .then(({ request, body }) => {
                    message.success(lang.deletedSuccessfully);
                })
                .then(() => {
                    this.getRelatedData();
                })
                .catch((err) => {
                    this.props.setError(err);
                });
        } else {
            message.error(lang.noSelectedFixture);
        }
    }

    getRelatedData() {
        const { fixtureId } = this.props.params;
        if (fixtureId) {
            this.setState(
                {
                    isLoadingFlag: true,
                },
                () => {
                    relatedApi
                        .getRelatedData(fixtureId)
                        .then(({ request, body }) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    relatedData: body,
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
        } else {
            const { lang } = this.props;
            message.error(lang.noSelectedFixture);
        }
    }
}

RelatedPartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: RelatedPartPage,
    stateProps: ['lang', 'partGroups', 'parts', 'appState'],
    actionProps: ['setError', 'listPartsRequest'],
});
