/**
 * Created by Administrator on 2016-7-25.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import LoadingControl from 'LoadingControl';
import RelatedPartAndDimensionTree from '../components/RelatedPartAndDimensionTree';
import SelectPointsModal from '../components/SelectPointsModal';
import { Button, Modal, message } from 'antd';
const confirm = Modal.confirm;

import * as relatedApi from '../apis/relatedApi';

class RelatedDimensionPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectPointsModalVisible: false,
            relatedData: null,
            relatedDimensionId: null,
            partId: null,
            isLoadingFlag: false,
        };
    }

    render() {
        const { lang, appState, parts } = this.props;
        const { selectPointsModalVisible, relatedData, relatedDimensionId, partId, isLoadingFlag } = this.state;
        if (isLoadingFlag) {
            return (
                <div className="v-relative-container">
                    <LoadingControl isLoading={isLoadingFlag} />
                </div>
            );
        }
        const hasRelatedPermission = webtopUtility.hasRelatedPermission(appState);
        const currentPart = partId && parts.getById(partId);
        const hasPartPermission = currentPart && webtopUtility.hasPartPermission(appState, currentPart);
        return (
            <div className="v-relative-container">
                <div className="v-fixture-tools">
                    <div className="v-toolbar">
                        <Button onClick={this.handleShowSelectPointsModal.bind(this)} disabled={!hasRelatedPermission}>
                            {lang.addRelated}
                        </Button>
                        <Button onClick={this.handleDeleteSelectedRelatedDimension.bind(this)} disabled={!hasRelatedPermission}>
                            {lang.cancelRelated}
                        </Button>
                        <Button onClick={this.handleViewPoints.bind(this)} disabled={!hasPartPermission}>
                            {lang.view}
                        </Button>
                    </div>
                    <SelectPointsModal
                        visible={selectPointsModalVisible}
                        onCancel={this.handleHideSelectPointsModal.bind(this)}
                        onSelect={this.handleGetSelectedPoint.bind(this)}
                    />
                </div>
                <div className="v-fixture-content">
                    <RelatedPartAndDimensionTree
                        data={relatedData}
                        showDimension={true}
                        dimensionId={relatedDimensionId}
                        partId={partId}
                        onSelect={this.handleGetSelectedRelatedDimension.bind(this)}
                    />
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
        const { relatedDimensionId, partId } = this.state;
        if (relatedDimensionId && partId) {
            let url = `/parts/${partId}/points/${relatedDimensionId}/tendency`;
            this.context.router.push(url);
        } else {
            let { lang } = this.props;
            message.error(lang.noSelectedRelatedDimension);
        }
    }

    handleDeleteSelectedRelatedDimension() {
        const { lang } = this.props;
        const { relatedDimensionId } = this.state;
        if (relatedDimensionId) {
            confirm({
                title: lang.sureDeleteSelectedRelatedDimension,
                onOk: () => {
                    this.deleteRelatedDimension(relatedDimensionId);
                },
                onCancel: () => {},
            });
        } else {
            message.error(lang.noSelectedRelatedDimension);
        }
    }

    handleGetSelectedRelatedDimension(key) {
        const { relatedDimensionId, partId } = this.state;
        let dimensionId = null,
            modelId = null;
        if (key[0]) {
            let dimension = key[0].split('_');
            if (dimension[0] == 'dimension') {
                if (relatedDimensionId != dimension[1]) {
                    dimensionId = dimension[1];
                }
            }
            if (dimension[2] == 'part') {
                if (dimension[3]) {
                    modelId = dimension[3];
                }
            }
        }
        this.setState({
            relatedDimensionId: dimensionId,
            partId: modelId,
        });
    }

    handleShowSelectPointsModal() {
        this.setState({
            selectPointsModalVisible: true,
        });
    }

    handleHideSelectPointsModal() {
        this.setState({
            selectPointsModalVisible: false,
        });
    }

    handleGetSelectedPoint(keys = [], items) {
        this.setState(
            {
                selectPointsModalVisible: false,
            },
            () => {
                if (keys[0]) {
                    this.putRelatedDimension(keys[0]);
                }
            },
        );
    }

    putRelatedDimension(dimensionId) {
        const { fixtureId } = this.props.params;
        const { lang } = this.props;
        if (fixtureId) {
            relatedApi
                .putRelatedDimension({ fixtureId, dimensionId })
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

    deleteRelatedDimension(dimensionId) {
        const { fixtureId } = this.props.params;
        const { lang } = this.props;
        if (fixtureId) {
            relatedApi
                .deleteRelatedDimension({ fixtureId, dimensionId })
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

RelatedDimensionPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: RelatedDimensionPage,
    stateProps: ['lang', 'partGroups', 'parts', 'appState'],
    actionProps: ['setError', 'listPartsRequest'],
});
