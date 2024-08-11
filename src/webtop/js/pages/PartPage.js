/**
 * Created by Administrator on 2016/6/20.
 */
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import * as apiUtility from '../utilities/apiUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Icon, Tooltip, Form } from 'antd';

import AddPartSetModal from '../components/AddPartSetModal';
import PartMiddleNav from '../components/PartMiddleNav';
import PartsTree from '../components/PartsTree';

class PartPage extends Component {
    constructor(props) {
        super(props);
        let { isTree } = apiUtility.getParams();
        this.state = {
            isShowPartsTree: isTree == 'true',
            addPartModalVisible: false,
            AddPartSetModal: Form.create()(AddPartSetModal),
        };
    }

    render() {
        const { lang, routes, params, parts, appState, plants } = this.props;
        const { partId } = this.props.params;
        const { isShowPartsTree, addPartModalVisible, AddPartSetModal } = this.state;
        let current = '';
        if (routes[2] || partId) {
            current = routes[2] ? routes[2].path : partId;
        }

        const part = partId && parts.getById(partId);
        const canViewModel = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'model', 'view');
        if (!canViewModel) {
            return <div>No permission</div>;
        }
        const canAddPart = part && webtopUtility.hasRightToPerformPlantAction(appState, plants, part, 'model', 'add');

        return (
            <div className="v-relative-container">
                <div className={isShowPartsTree ? 'v-part-tree-container' : 'v-hide-container'}>
                    <div className="v-part-tree-btn">
                        {canAddPart ? (
                            <Tooltip placement="top" title={lang.addPart}>
                                <Icon type="plus" onClick={this.handleAddPartClick.bind(this)}></Icon>
                            </Tooltip>
                        ) : null}
                        <Tooltip placement="top" title={lang.closeNavigation}>
                            <Icon type="cross" onClick={this.handleTriggerShowPartTree.bind(this)}></Icon>
                        </Tooltip>
                    </div>
                    <div className="v-part-tree">
                        <PartsTree partId={partId} onSelect={this.getPartsTreeNode.bind(this)}></PartsTree>
                    </div>
                    <AddPartSetModal visible={addPartModalVisible} onCancel={this.handleCancelPartModal.bind(this)} />
                </div>
                <div className="v-normal-container">
                    <PartMiddleNav
                        routes={routes}
                        current={current}
                        params={params}
                        onPartChange={this.handleGetPart.bind(this)}
                        showPartsCascader={isShowPartsTree}
                        context={this.context}
                        onShowPartsTree={this.showPartsTreeCard.bind(this)}
                    />
                    <div className={isShowPartsTree ? 'v-show-part-tree-page' : 'v-second-nav-page'}>{this.props.children}</div>
                </div>
            </div>
        );
    }

    handleAddPartClick() {
        this.setState({
            addPartModalVisible: true,
            AddPartSetModal: Form.create()(AddPartSetModal),
        });
    }

    handleCancelPartModal() {
        this.setState({
            addPartModalVisible: false,
        });
    }

    handleTriggerShowPartTree() {
        const { isShowPartsTree } = this.state;
        this.setState(
            {
                isShowPartsTree: !isShowPartsTree,
            },
            () => {
                this.parseLocaltionHashAndPush(!isShowPartsTree);
            },
        );
    }

    showPartsTreeCard() {
        const { isShowPartsTree } = this.state;
        this.setState(
            {
                isShowPartsTree: !isShowPartsTree,
            },
            () => {
                this.parseLocaltionHashAndPush(!isShowPartsTree);
            },
        );
    }

    getPartsTreeNode(key) {
        if (key[0]) {
            let nodes = key[0].split('_');
            if (nodes[0] == 'part') {
                this.changePartIdInLocationUrl(nodes[1]);
            } else if (nodes[0] == 'project') {
                const search = apiUtility.getSearch();
                this.context.router.push(`/projects/${nodes[1]}${search}`);
            }
        }
    }

    handleGetPart(part) {
        const { partId } = part || {};
        partId && this.changePartIdInLocationUrl(partId);
    }

    changePartIdInLocationUrl(id) {
        const { routes, parts, plants, appState, lang } = this.props;
        let url = `/parts/${id}`;
        const navList = webtopUtility.getPartsSubNav({ appState, parts, plants, partId: id, url: url + '/', lang });
        if (routes) {
            if (routes.length == 2) {
                if (navList && navList.length) {
                    url = url + `/${navList[0].id}`;
                }
            } else if (routes.length == 3) {
                let path = this.getCurrentRoutePath(routes[2].path);
                if (path) {
                    url = url + '/' + path;
                }
            } else if (routes.length == 4) {
                let path2 = this.getCurrentRoutePath(routes[2].path);
                let path3 = this.getCurrentRoutePath(routes[3].path);
                if (path2) {
                    url = url + '/' + path2;
                    if (path3) {
                        url = url + '/' + path3;
                    }
                }
            }
        }
        const search = apiUtility.getSearch();
        if (search) {
            url = `${url}${search}`;
        }
        this.context.router.push(url);
    }

    getCurrentRoutePath(path) {
        let newPath = path;
        if (!newPath) {
            return newPath;
        }
        if (newPath.indexOf('/') != -1) {
            const pathList = path.split('/');
            newPath = pathList[0];
            if (newPath && newPath.indexOf(':') != -1) {
                newPath = '';
            }
        } else if (newPath.indexOf(':') != -1) {
            newPath = '';
        }
        return newPath;
    }

    parseLocaltionHashAndPush(isShowPartsTree) {
        const hash = window.location.hash;
        let endIndex;
        if (hash.indexOf('?') > -1) {
            endIndex = hash.indexOf('?');
        }
        let currentRoute = hash.substring(1, endIndex);
        const search = apiUtility.getSearch({ isTree: isShowPartsTree });
        if (search) {
            currentRoute = `${currentRoute}${search}`;
        }
        this.context.router.push(currentRoute);
    }
}

PartPage.contextTypes = {
    router: PropTypes.object.isRequired,
};

export default reduxUtility.connectComponent({
    component: PartPage,
    stateProps: ['lang', 'appState', 'parts', 'plants', 'regions'],
    actionProps: ['listPartsRequest'],
});
