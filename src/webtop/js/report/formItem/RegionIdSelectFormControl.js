/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

import ModalControl from '../../components/ModalControl';
import { Button, Icon, Modal, Tree } from 'antd';
const TreeNode = Tree.TreeNode;

class RegionIdSelectFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
            regionId: props.value || '',
        };
    }

    render() {
        const { lang, value, appState, parts, disabled, params } = this.props;
        const { partId } = this.props.params || {};
        const { modalVisible, regionId } = this.state;
        let btnTitle = lang.selectRegion;
        let selectedKey = '';
        if (regionId) {
            selectedKey = 'region_' + regionId;
        }
        const nodes = [];
        if (parts) {
            if (partId) {
                const currentPart = parts.find((item) => item.get('id') == partId);
                const regionsInPart = currentPart && currentPart.get('regions');
                regionsInPart &&
                    regionsInPart.forEach((region) => {
                        if (region.get('id') == regionId) {
                            btnTitle = region.get('code') || region.get('name');
                        }
                        nodes.push(<TreeNode key={'region_' + region.get('id')} title={region.get('code') || region.get('name')} />);
                    });
            } else {
                parts.forEach((part) => {
                    if (webtopUtility.hasPartPermission(appState, part)) {
                        const partKey = 'part' + '_' + part.get('id');
                        const regions = part.get('regions');
                        let partTree = <TreeNode key={partKey} title={part.get('name')} />;
                        const regionTrees = [];
                        regions && regions.forEach((region) => {
                            if (region.get('id') == regionId) {
                                btnTitle = region.get('code') || region.get('name');
                            }
                            regionTrees.push(<TreeNode key={'region_' + region.get('id')} title={region.get('code') || region.get('name')} />);
                        });
                        if (regionTrees.length) {
                            partTree = (
                                <TreeNode key={partKey} title={part.get('name')}>
                                    {regionTrees}
                                </TreeNode>
                            );
                        }
                        nodes.push(partTree);
                    }
                });
            }
        }
        return (
            <div className="v-display-inline">
                <ModalControl
                    maskClosable={false}
                    title={lang.selectRegion}
                    visible={modalVisible}
                    onCancel={this.handleHideModal.bind(this)}
                    onOk={this.handleSureSelectedRegion.bind(this)}
                >
                    <div className="v-normal-modal">
                        <Tree defaultExpandAll onSelect={this.handleSelectedRegionId.bind(this)} selectedKeys={[selectedKey]}>
                            {nodes}
                        </Tree>
                    </div>
                </ModalControl>
                <Button style={{ position: 'relative' }} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                {!disabled && (
                    <span className={value ? 'v-report-icon-btn' : 'v-hide-div'} onClick={this.handleCancelRegionId.bind(this)}>
                        <Icon type="close-circle-o" />
                    </span>
                )}
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, parts, partId, disabled, params = {} } = this.props;
        const { modalVisible, regionId } = this.state;
        const nextParams = nextProps.params || {};
        return (
            nextProps.value != value ||
            nextProps.disabled != disabled ||
            nextParams.partId != params.partId ||
            nextProps.parts != parts ||
            nextState.modalVisible != modalVisible ||
            nextState.regionId != regionId
        );
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.value != this.props.value) {
            this.setState({
                regionId: nextProps.value || '',
            });
        }
    }

    componentDidUpdate(prevProps) {
        if (this.__getPartId(prevProps) != this.__getPartId(this.props)) {
            this.loadRegions();
        }
    }

    componentDidMount() {
        const { listPartsRequest, parts } = this.props;
        this.isMountedFlag = true;
        if (!parts || !parts.count()) {
            listPartsRequest && listPartsRequest();
        }

        this.loadRegions();
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    __getPartId(props) {
        const { partId } = props.params || {};
        return partId;
    }

    loadRegions() {
        const partId = this.__getPartId(this.props);
        if (!partId) {
            return;
        }

        const { parts, getModelDetailRequest } = this.props;
        let part = parts && parts.getById(partId);
        if (!part) {
            return;
        }

        let regions = part && part.get('regions');
        if (!regions) {
            getModelDetailRequest({ modelId: partId });
        }
    }

    handleHideModal() {
        this.setState({
            modalVisible: false,
        });
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    handleSureSelectedRegion() {
        const { onChange } = this.props;
        const { regionId } = this.state;
        this.setState(
            {
                modalVisible: false,
            },
            () => {
                onChange && onChange(regionId);
            },
        );
    }

    handleSelectedRegionId(key) {
        let value = '';
        if (key[0]) {
            const keys = key[0].split('_');
            if (keys[0] == 'region') {
                value = keys[1] ? parseInt(keys[1], 10) : keys[1];
            }
        }
        this.setState({
            regionId: value,
        });
    }

    handleCancelRegionId() {
        const { onChange } = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: RegionIdSelectFormControl,
    stateProps: ['lang', 'parts', 'appState'],
    actionProps: ['listPartsRequest', 'getModelDetailRequest'],
});
