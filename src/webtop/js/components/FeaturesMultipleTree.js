/**
 * Created by Administrator on 2016-7-6.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import DimensionList from './DimensionList';
import LoadingControl from 'LoadingControl';
import { Tree, Input, Popover } from 'antd';
const TreeNode = Tree.TreeNode;

class FeaturesMultipleTree extends Component {
    constructor(props) {
        super(props);
        this.state = {
            searchValue: null,
            isLoading: false,
            selectedKeys: props.current || [],
        };
    }

    render() {
        const { parts, partId, regionId, lang, style } = this.props;
        const { searchValue, selectedKeys, isLoading } = this.state;

        const dimensionIdJson = {};
        selectedKeys &&
            selectedKeys.forEach((key) => {
                dimensionIdJson[key] = true;
            });

        return (
            <div style={{ backgroundColor: '#ffffff', border: '1px solid #d9d9d9' }}>
                <Input
                    id="largeInput"
                    size="large"
                    placeholder={lang.search}
                    className="v-no-border-radius v-input-only-bottom-border"
                    onChange={this.handleSearchChanged.bind(this)}
                />
                <div style={style}>
                    {isLoading ? (
                        <LoadingControl isLoading={isLoading} style={{ paddingTop: 50 }} />
                    ) : (
                        <DimensionList
                            partId={partId}
                            type="checkbox"
                            selections={false}
                            searchValue={searchValue}
                            selectedKeys={dimensionIdJson}
                            onSelect={this.handleSelectDimensionIds.bind(this)}
                        />
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        const { partId, setError } = this.props;
        this.isMountedFlag = true;
        partId &&
            this.setState(
                {
                    isLoading: true,
                },
                () => {
                    reduxUtility.getModelDetailsByModelId(partId, this.props, (err, data) => {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                            err && setError(err);
                        }
                    });
                },
            );
    }

    componentDidUpdate(nextProps) {
        const { partId, setError } = this.props;
        if (nextProps.partId != partId) {
            this.setState(
                {
                    searchValue: null,
                    isLoading: true,
                    selectedKeys: [],
                },
                () => {
                    if (partId) {
                        reduxUtility.getModelDetailsByModelId(partId, this.props, (err, data) => {
                            if (this.isMountedFlag) {
                                this.setState({
                                    isLoading: false,
                                });
                                err && setError(err);
                            }
                        });
                    } else {
                        if (this.isMountedFlag) {
                            this.setState({
                                isLoading: false,
                            });
                        }
                    }
                },
            );
        }
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { parts, regionId, style, current } = this.props;
        const { searchValue, selectedKeys, isLoading } = this.state;
        return (
            nextProps.parts != parts ||
            nextProps.regionId != regionId ||
            nextProps.style != style ||
            nextProps.current != current ||
            nextState.searchValue != searchValue ||
            nextState.isLoading != isLoading ||
            nextState.selectedKeys != selectedKeys
        );
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleSearchChanged(e) {
        this.setState({
            searchValue: e.target.value,
        });
    }

    handleSelectDimensionIds(keys, ids, rows) {
        const { onPointIdChange } = this.props;
        this.setState({
            selectedKeys: ids,
        });
        onPointIdChange && onPointIdChange(ids);
    }
}

export default reduxUtility.connectComponent({
    component: FeaturesMultipleTree,
    stateProps: ['lang', 'parts'],
    actionProps: ['setError', 'getModelDetailRequest'],
});
