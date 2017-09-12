import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as objectUtility from '../utilities/objectUtility';

import FontAwesome from 'FontAwesome';
import { Popover } from 'antd';

class DimensionList extends Component {

    constructor(props){
        super(props);
        this.state = {
            shrinkKeys: {}
        };
    }

    render(){
        const { lang, selectedKey, parts, partId, searchValue } = this.props;
        const { shrinkKeys } = this.state;
       
        const upperSearchValue = searchValue && searchValue.toUpperCase();
        const part = parts && partId && parts.getById(partId);
        let dimensions = part ? part.get('dimensions') : null;
        let regions = part ? part.get('regions') : null;
        const dimensionJson = {};
        const dimensionInRegion = {};
        const dimensionNoRegion = [];

        if(dimensions){
            regions && regions.forEach(region => {
                const dimensionIdInRegion = region.get('dimensionIds');
                dimensionIdInRegion && dimensionIdInRegion.forEach(dimensionId => {
                    dimensionInRegion[dimensionId] = true;
                });
            });

            dimensions.forEach(dimension => {
                const dimensionId = dimension.get('id');
                const dimensionCode = dimension.get('code');
                const upperDimensionCode = dimensionCode && dimensionCode.toUpperCase();
                if (searchValue && upperDimensionCode.indexOf(upperSearchValue) === -1) {
                    return;
                }
                const item = {
                    id: dimensionId,
                    code: dimensionCode,
                    description: dimension.get('description')
                }
                if(!dimensionInRegion[dimensionId]){
                    dimensionNoRegion.push(item);
                }
                dimensionJson[dimensionId] = item;
            });
        }

        const isShrinkNoRegion = shrinkKeys['noRegion'];
        return (
            <div className="v-scroll-container">
                {
                    regions && regions.map(region => {
                        const regionId = region.get('id');
                        const regionCode = region.get('name');
                        const dimensionIds = region.get('dimensionIds');
                        const isShrink = shrinkKeys[regionId];
                        return <div>
                            <div className="v-dimension-group-title" onClick={() => this.handleExpand(regionId)}>
                                <div className="v-dimension-group-title-icon">
                                    <FontAwesome type={isShrink ? "caret-up" : "caret-down"}/>
                                </div>
                                {regionCode}
                            </div>
                            <ul className={isShrink && 'v-hide-container'}>
                                {
                                    dimensionIds && dimensionIds.map(id => {
                                        let selectedStyle = '';
                                        const dimensionItem = dimensionJson[id];
                                        if(!dimensionItem){
                                            return [];
                                        }
                                        const {code,description} = dimensionItem;
                                        if(id == selectedKey){
                                            selectedStyle = 'v-dimension-item-selected';
                                        }
                                        return <li key={`${regionId}_${id}`} className={`v-dimension-item ${selectedStyle}`}
                                                    onClick={() => this.handleListenItemSelect(id)}>
                                                    {
                                                        description ? <Popover content={description} placement="rightTop" trigger="hover">
                                                            <span>{code}</span>
                                                        </Popover> : code
                                                    }
                                                </li>;
                                    })
                                }
                            </ul>
                        </div>
                    })
                }
                {
                    dimensionNoRegion.length ? <div>
                        <div className="v-dimension-group-title" onClick={() => this.handleExpand('noRegion')}>
                            <div className="v-dimension-group-title-icon">
                                <FontAwesome type={isShrinkNoRegion ? "caret-up" : "caret-down"}/>
                            </div>
                            {lang.pointsWithoutAnyRegion}
                        </div>
                        <ul className={isShrinkNoRegion && 'v-hide-container'}>
                            {
                                dimensionNoRegion.map(item => {
                                    let selectedStyle = '';
                                    if(item.id == selectedKey){
                                        selectedStyle = 'v-dimension-item-selected';
                                    }
                                    return <li key={item.id} className={`v-dimension-item ${selectedStyle}`}
                                                onClick={() => this.handleListenItemSelect(item.id)}>
                                                {
                                                    item.description ? <Popover content={description} placement="rightTop" trigger="hover">
                                                        {item.code}
                                                    </Popover> : item.code
                                                }
                                    </li>;
                                })
                            }
                        </ul>
                    </div> : ''
                }
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        return nextProps.partId != this.props.partId || 
               nextProps.searchValue != this.props.searchValue || 
               nextProps.selectedKey != this.props.selectedKey ||
               !objectUtility.isEqualObj(nextState.shrinkKeys,this.state.shrinkKeys) ||
               nextProps.parts != this.props.parts;
    }

    handleListenItemSelect(key){
        const { onClick } = this.props;
        onClick && onClick(key);
    }

    handleExpand(key){
        const { shrinkKeys } = this.state;
        const keys = Object.assign({},shrinkKeys);
        keys[key] = !shrinkKeys[key];
        this.setState({
            shrinkKeys: keys
        });
    }
}

export default reduxUtility.connectComponent({
    component: DimensionList,
    stateProps: [
        'lang',
        'parts'
    ],
    actionProps: [
        
    ]
});