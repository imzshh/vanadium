import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';
import * as webtopUtility from '../utilities/webtopUtility';

import FontAwesome from 'FontAwesome';
import { Popover, Button } from 'antd';

class DimensionList extends Component {
    constructor(props) {
        super(props);
        this.state = {
            shrinkKeys: {},
        };
    }

    render() {
        const { lang, selectedKeys = {}, parts, partId, regionId, searchValue, type, selections = true, toolsClassName = '' } = this.props;
        const { shrinkKeys } = this.state;

        let normalIcon = null;
        let selectedIcon = null;

        if (type == 'radio') {
            normalIcon = (
                <span className="v-dimension-item-icon">
                    <FontAwesome type="circle-o" />
                </span>
            );
            selectedIcon = (
                <span className="v-dimension-item-icon v-dimension-item-icon-selected">
                    <FontAwesome type="dot-circle-o" />
                </span>
            );
        } else if (type == 'checkbox') {
            normalIcon = (
                <span className="v-dimension-item-icon">
                    <FontAwesome type="square-o" />
                </span>
            );
            selectedIcon = (
                <span className="v-dimension-item-icon v-dimension-item-icon-selected">
                    <FontAwesome type="check-square" />
                </span>
            );
        }

        const upperSearchValue = searchValue && searchValue.toUpperCase();
        const part = parts && partId && parts.getById(partId);
        let dimensions = part ? part.get('dimensions') : null;
        let regions = part ? part.get('regions') : null;
        const dimensionJson = {};
        const dimensionInRegion = {};
        const dimensionNoRegion = [];
        const selectedDimensions = [];
        const selectedDimensionIds = [];

        const invertDimensionJson = {};
        const invertDimensionIds = [];
        const invertDimensions = [];

        const allDimensionJson = {};
        const allDimensionIds = [];
        const allDimensions = [];

        let currentDimensionIdsInRegion = [];

        const regionsState = {};
        const dimensionsSelectedInRegions = {};
        const dimensionsJSON = {};

        let hasDimensionSelectedNoRegion = false;
        let noHasDimensionSelectedNoRegion = false;
        const dimensionsSelectedInNoRegion = {
            allSelected: {},
            allNoSelected: {},
        };

        if (dimensions) {
            regions &&
                regions.forEach((region) => {
                    const currentRegionId = region.get('id');
                    if (regionId && regionId != currentRegionId) {
                        return;
                    }
                    const dimensionIdInRegion = region.get('dimensionIds');
                    currentDimensionIdsInRegion = dimensionIdInRegion || [];
                    const allDimensionsSelected = {};
                    const allDimensionsNoSelected = {};
                    let hasDimensionSelectedRegion = false;
                    let noHasDimensionSelectedRegion = false;
                    dimensionIdInRegion &&
                        dimensionIdInRegion.forEach((dimensionId) => {
                            dimensionInRegion[dimensionId] = true;
                            allDimensionsSelected[dimensionId] = true;
                            allDimensionsNoSelected[dimensionId] = false;
                            if (selectedKeys[dimensionId] && !hasDimensionSelectedRegion) {
                                hasDimensionSelectedRegion = true;
                            }
                            if (!selectedKeys[dimensionId] && !noHasDimensionSelectedRegion) {
                                noHasDimensionSelectedRegion = true;
                            }
                        });
                    regionsState[currentRegionId] = hasDimensionSelectedRegion ? (noHasDimensionSelectedRegion ? 'section' : 'all') : '';
                    dimensionsSelectedInRegions[currentRegionId] = {
                        allSelected: allDimensionsSelected,
                        allNoSelected: allDimensionsNoSelected,
                    };
                });

            dimensions.forEach((dimension) => {
                const dimensionId = dimension.get('id');
                if (regionId && currentDimensionIdsInRegion.indexOf(dimensionId) == -1) {
                    return;
                }
                const dimensionCode = dimension.get('code');
                const upperDimensionCode = dimensionCode && dimensionCode.toUpperCase();
                const item = {
                    id: dimensionId,
                    code: dimensionCode,
                    description: dimension.get('description'),
                };
                dimensionsJSON[dimensionId] = item;
                if (selectedKeys[dimensionId]) {
                    selectedDimensions.push(item);
                    selectedDimensionIds.push(dimensionId);
                } else {
                    invertDimensionJson[dimensionId] = true;
                    invertDimensionIds.push(dimensionId);
                    invertDimensions.push(item);
                }

                allDimensionJson[dimensionId] = true;
                allDimensionIds.push(dimensionId);
                allDimensions.push(item);

                if (searchValue && upperDimensionCode.indexOf(upperSearchValue) === -1) {
                    return;
                }
                if (!dimensionInRegion[dimensionId]) {
                    dimensionNoRegion.push(item);
                    dimensionsSelectedInNoRegion.allNoSelected[dimensionId] = false;
                    dimensionsSelectedInNoRegion.allSelected[dimensionId] = true;
                    if (selectedKeys[dimensionId] && !hasDimensionSelectedNoRegion) {
                        hasDimensionSelectedNoRegion = true;
                    }
                    if (!selectedKeys[dimensionId] && !noHasDimensionSelectedNoRegion) {
                        noHasDimensionSelectedNoRegion = true;
                    }
                }
                dimensionJson[dimensionId] = item;
            });
        }

        const isShrinkNoRegion = shrinkKeys['noRegion'];

        const isShowTools = selections && type == 'checkbox';

        let noRegionIcon = '';
        let noRegionState = hasDimensionSelectedNoRegion ? (noHasDimensionSelectedNoRegion ? 'section' : 'all') : '';
        if (type == 'checkbox' && !regionId && dimensionNoRegion.length) {
            noRegionIcon = (
                <span
                    className="v-dimension-item-icon"
                    onClick={(e) => this.handleSelectDimensionsInregion(e, dimensionsSelectedInNoRegion.allSelected, selectedKeys, dimensionsJSON)}
                >
                    <FontAwesome type="square-o" />
                </span>
            );
            if (noRegionState == 'all') {
                noRegionIcon = (
                    <span
                        className="v-dimension-item-icon v-dimension-item-icon-selected"
                        onClick={(e) => this.handleSelectDimensionsInregion(e, dimensionsSelectedInNoRegion.allNoSelected, selectedKeys, dimensionsJSON)}
                    >
                        <FontAwesome type="check-square" />
                    </span>
                );
            } else if (noRegionState == 'section') {
                noRegionIcon = (
                    <span
                        className="v-dimension-item-icon v-dimension-item-icon-selected"
                        onClick={(e) => this.handleSelectDimensionsInregion(e, dimensionsSelectedInNoRegion.allSelected, selectedKeys, dimensionsJSON)}
                    >
                        <FontAwesome type="minus-square" />
                    </span>
                );
            }
        }

        return (
            <div
                className="v-relative-container v-no-outline"
                tabIndex="0"
                onBlur={this.handleListenDimensionListBlur.bind(this)}
                onFocus={this.handleListenDimensionListFocus.bind(this)}
            >
                {isShowTools ? (
                    <div className={`v-toolbar ${toolsClassName}`} style={{ paddingLeft: 10 }}>
                        <Button onClick={() => this.handleSelectAll(allDimensionJson, allDimensionIds, allDimensions)}>{lang.selectAll}</Button>
                        <Button onClick={() => this.handleSelectInvert(invertDimensionJson, invertDimensionIds, invertDimensions)}>{lang.selectInvert}</Button>
                    </div>
                ) : (
                    ''
                )}
                <div className={isShowTools ? 'v-dimension-list' : 'v-scroll-container'}>
                    {regions &&
                        regions.map((region) => {
                            const regionKey = region.get('id');
                            if (regionId && regionKey != regionId) {
                                return [];
                            }
                            const regionCode = region.get('name');
                            const dimensionIds = region.get('dimensionIds');
                            const isShrink = shrinkKeys[regionKey];
                            const dimensionsSelected = dimensionsSelectedInRegions[regionKey] || {};
                            let regionIcon = '';
                            if (type == 'checkbox') {
                                regionIcon = (
                                    <span
                                        className="v-dimension-item-icon"
                                        onClick={(e) => this.handleSelectDimensionsInregion(e, dimensionsSelected.allSelected, selectedKeys, dimensionsJSON)}
                                    >
                                        <FontAwesome type="square-o" />
                                    </span>
                                );
                                if (regionsState[regionKey] == 'all') {
                                    regionIcon = (
                                        <span
                                            className="v-dimension-item-icon v-dimension-item-icon-selected"
                                            onClick={(e) =>
                                                this.handleSelectDimensionsInregion(e, dimensionsSelected.allNoSelected, selectedKeys, dimensionsJSON)
                                            }
                                        >
                                            <FontAwesome type="check-square" />
                                        </span>
                                    );
                                } else if (regionsState[regionKey] == 'section') {
                                    regionIcon = (
                                        <span
                                            className="v-dimension-item-icon v-dimension-item-icon-selected"
                                            onClick={(e) =>
                                                this.handleSelectDimensionsInregion(e, dimensionsSelected.allSelected, selectedKeys, dimensionsJSON)
                                            }
                                        >
                                            <FontAwesome type="minus-square" />
                                        </span>
                                    );
                                }
                            }
                            return (
                                <div>
                                    <div className="v-dimension-group-title" onClick={() => this.handleExpand(regionKey)}>
                                        <div className="v-dimension-group-title-icon">
                                            <FontAwesome type={isShrink ? 'caret-up' : 'caret-down'} />
                                        </div>
                                        {regionIcon}
                                        {regionCode}
                                    </div>
                                    <ul className={isShrink && 'v-hide-container'}>
                                        {dimensionIds &&
                                            dimensionIds.map((id, index) => {
                                                let selectedStyle = '';
                                                const dimensionItem = dimensionJson[id];
                                                if (!dimensionItem) {
                                                    return [];
                                                }
                                                const { code, description } = dimensionItem;
                                                let iconHtml = '';
                                                if (type) {
                                                    iconHtml = normalIcon;
                                                    if (selectedKeys[id]) {
                                                        iconHtml = selectedIcon;
                                                    }
                                                } else {
                                                    if (selectedKeys[id]) {
                                                        selectedStyle = 'v-dimension-item-selected';
                                                    }
                                                }

                                                return (
                                                    <li
                                                        key={`${regionKey}_${id}`}
                                                        className={`v-dimension-item ${selectedStyle}`}
                                                        onDoubleClick={() => this.handleListenItemDoubleSelect(dimensionItem)}
                                                        onClick={() => this.handleListenItemSelect(dimensionItem, selectedDimensionIds, selectedDimensions)}
                                                    >
                                                        {iconHtml}
                                                        {description ? (
                                                            <Popover content={description} placement="rightTop" trigger="hover">
                                                                <span>{(index + 1).toString() + '. ' + code}</span>
                                                            </Popover>
                                                        ) : (
                                                            (index + 1).toString() + '. ' + code
                                                        )}
                                                    </li>
                                                );
                                            })}
                                    </ul>
                                </div>
                            );
                        })}
                    {!regionId && dimensionNoRegion.length ? (
                        <div>
                            <div className="v-dimension-group-title" onClick={() => this.handleExpand('noRegion')}>
                                <div className="v-dimension-group-title-icon">
                                    <FontAwesome type={isShrinkNoRegion ? 'caret-up' : 'caret-down'} />
                                </div>
                                {noRegionIcon}
                                {lang.pointsWithoutAnyRegion}
                            </div>
                            <ul className={isShrinkNoRegion && 'v-hide-container'}>
                                {dimensionNoRegion.map((item, index) => {
                                    let selectedStyle = '';
                                    let iconHtml = '';
                                    if (type) {
                                        iconHtml = normalIcon;
                                        if (selectedKeys[item.id]) {
                                            iconHtml = selectedIcon;
                                        }
                                    } else {
                                        if (selectedKeys[item.id]) {
                                            selectedStyle = 'v-dimension-item-selected';
                                        }
                                    }
                                    return (
                                        <li
                                            key={item.id}
                                            className={`v-dimension-item ${selectedStyle}`}
                                            onDoubleClick={() => this.handleListenItemDoubleSelect(item)}
                                            onClick={() => this.handleListenItemSelect(item, selectedDimensionIds, selectedDimensions)}
                                        >
                                            {iconHtml}
                                            {item.description ? (
                                                <Popover content={item.description} placement="rightTop" trigger="hover">
                                                    {(index + 1).toString() + '. ' + item.code}
                                                </Popover>
                                            ) : (
                                                (index + 1).toString() + '. ' + item.code
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ) : (
                        ''
                    )}
                </div>
            </div>
        );
    }

    componentDidMount() {
        this.loadRegions();
    }

    shouldComponentUpdate(nextProps, nextState) {
        return (
            nextProps.partId != this.props.partId ||
            nextProps.regionId != this.props.regionId ||
            nextProps.searchValue != this.props.searchValue ||
            !objectUtility.isEqualObj(nextProps.selectedKeys, this.props.selectedKeys) ||
            !objectUtility.isEqualObj(nextState.shrinkKeys, this.state.shrinkKeys) ||
            nextProps.parts != this.props.parts
        );
    }

    componentDidUpdate(prevProps) {
        if (this.__getPartId(prevProps) != this.__getPartId(this.props)) {
            this.loadRegions();
        }
    }

    __getPartId(props) {
        return props.partId;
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

    handleSelectDimensionsInregion(e, dimensionIds = {}, selectedKeys, allDimension) {
        e.stopPropagation();
        const currentKeys = Object.assign({}, selectedKeys, dimensionIds);
        const adjustedKeys = {};
        const adjustedDimensionIds = [];
        const adjustedDimensions = [];
        Object.keys(currentKeys).forEach((key) => {
            if (currentKeys[key]) {
                adjustedKeys[key] = true;
                adjustedDimensionIds.push(parseInt(key, 10));
                adjustedDimensions.push(allDimension[key]);
            }
        });
        const { onSelect } = this.props;
        onSelect && onSelect(adjustedKeys, adjustedDimensionIds, adjustedDimensions);
    }

    handleListenDimensionListFocus(ev) {
        ev = ev || window.event;
        ev.preventDefault();
        this.listenKeyDownEvent && webtopUtility.removeEventHandler('keydown', this.listenKeyDownEvent);
        this.listenKeyDownEvent = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.keyCode == 13) {
                const { onEnter } = this.props;
                onEnter && onEnter();
            }
        };
        webtopUtility.addEventHandler('keydown', this.listenKeyDownEvent);
    }

    handleListenDimensionListBlur(e) {
        e = e || window.event;
        e.preventDefault();
        this.listenKeyDownEvent && webtopUtility.removeEventHandler('keydown', this.listenKeyDownEvent);
    }

    handleSelectAll(keys, dimensionIds, dimensions) {
        const { onSelect } = this.props;
        onSelect && onSelect(keys, dimensionIds, dimensions);
    }

    handleSelectInvert(keys, dimensionIds, dimensions) {
        const { onSelect } = this.props;
        onSelect && onSelect(keys, dimensionIds, dimensions);
    }

    handleListenItemDoubleSelect(item) {
        const { onDoubleSelect } = this.props;
        const key = {};
        key[item.id] = true;
        onDoubleSelect && onDoubleSelect([key], [item.id], [item]);
    }

    handleListenItemSelect(item, dimensionIds, selectedDimensions) {
        const key = item.id;
        const { onSelect, type, selectedKeys = {} } = this.props;
        let keys = {};
        const isSelected = !selectedKeys[key];
        if (!type || type == 'radio') {
            keys[key] = isSelected;
            dimensionIds = [];
            selectedDimensions = [];
        } else if (type == 'checkbox') {
            keys = Object.assign({}, selectedKeys);
            if (isSelected) {
                keys[key] = isSelected;
            } else {
                keys.hasOwnProperty(key) && delete keys[key];
            }
        }
        if (isSelected) {
            selectedDimensions.push(item);
            dimensionIds.push(item.id);
        } else {
            const rowIndex = selectedDimensions.findIndex((dimension) => dimension.id == item.id);
            if (rowIndex != null) {
                selectedDimensions.splice(rowIndex, 1);
                dimensionIds.splice(rowIndex, 1);
            }
        }
        onSelect && onSelect(keys, dimensionIds, selectedDimensions);
    }

    handleExpand(key) {
        const { shrinkKeys } = this.state;
        const keys = Object.assign({}, shrinkKeys);
        keys[key] = !shrinkKeys[key];
        this.setState({
            shrinkKeys: keys,
        });
    }
}

export default reduxUtility.connectComponent({
    component: DimensionList,
    stateProps: ['lang', 'parts'],
    actionProps: ['getModelDetailRequest'],
});
