/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';

import ModalControl from '../../components/ModalControl';
import { Button, Icon, Modal, Tree } from 'antd';
const TreeNode = Tree.TreeNode;

class RegionSelectControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
            regionName: props.value || '',
        };
    }

    render() {
        const { lang, value, appState, parts, disabled, params, regionId } = this.props;
        const { partId } = this.props.params || {};
        const { modalVisible, regionName } = this.state;
        let btnTitle = lang.selectRegion;
        let selectedKey = '';
        if (regionName) {
            selectedKey = regionName;
        }
        const nodes = [];
        if (parts) {
            if (partId) {
                const currentPart = parts.find((item) => item.get('id') == partId);
                const regionsInPart = currentPart && currentPart.get('regions');
                regionsInPart &&
                    regionsInPart.forEach((region) => {
                        if (regionName) {
                            if (region.get('name') == regionName) {
                                btnTitle = region.get('name') || region.get('code');
                            }
                        } else {
                            if (regionId && region.get('id') == regionId) {
                                selectedKey = region.get('name');
                                btnTitle = region.get('name') || region.get('code');
                            }
                        }
                        nodes.push(<TreeNode key={region.get('name')} title={region.get('name') || region.get('code')} />);
                    });
            } else {
                parts.forEach((part) => {
                    if (webtopUtility.hasPartPermission(appState, part)) {
                        const partKey = 'part' + '_' + part.get('id');
                        const regions = part.get('regions');
                        let partTree = <TreeNode key={partKey} title={part.get('name')} />;
                        const regionTrees = [];
                        regions.forEach((region) => {
                            if (regionName) {
                                if (region.get('name') == regionName) {
                                    btnTitle = region.get('name') || region.get('code');
                                }
                            } else {
                                if (regionId && region.get('id') == regionId) {
                                    selectedKey = region.get('name');
                                    btnTitle = region.get('name') || region.get('code');
                                }
                            }
                            regionTrees.push(<TreeNode key={region.get('name')} title={region.get('name') || region.get('code')} />);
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
        const { value, parts, partId, disabled, params = {}, regionId } = this.props;
        const { modalVisible, regionName } = this.state;
        const nextParams = nextProps.params || {};
        return (
            nextProps.value != value ||
            nextProps.disabled != disabled ||
            nextParams.partId != params.partId ||
            nextProps.parts != parts ||
            nextState.modalVisible != modalVisible ||
            nextState.regionName != regionName ||
            nextProps.regionId != regionId
        );
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.value != this.props.value) {
            this.setState({
                regionName: nextProps.value || '',
            });
        }
    }

    componentDidMount() {
        const { listPartsRequest, parts } = this.props;
        this.isMountedFlag = true;
        if (!parts || !parts.count()) {
            listPartsRequest && listPartsRequest();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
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
        const { regionName } = this.state;
        this.setState(
            {
                modalVisible: false,
            },
            () => {
                onChange && onChange(regionName);
            },
        );
    }

    handleSelectedRegionId(key) {
        let value = '';
        if (key[0]) {
            const keys = key[0].split('_');
            if (keys[0] != 'part') {
                value = key[0];
            }
        }
        this.setState({
            regionName: value,
        });
    }

    handleCancelRegionId() {
        const { onChange } = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: RegionSelectControl,
    stateProps: ['lang', 'parts', 'appState'],
    actionProps: ['listPartsRequest'],
});
