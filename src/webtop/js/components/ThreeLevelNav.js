/**
 * Created by Administrator on 2016/6/16.
 */
import React, {Component, PropTypes} from 'react';
import {Link} from 'react-router';
import {Menu,Tooltip} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';

const MenuItem = Menu.Item;

class ThreeLevelNav extends Component {

    render(){
        let {data,routes,params} = this.props;
        let selectedKey = '';
        if(data && data.length){
            data.forEach(item => {
                if(routes){
                    if(routes.length == 3){
                        if(params){
                            selectedKey = params;
                        }
                    }else if(routes.length == 4){
                        if(routes[3].path.indexOf(item.name) != -1){
                            selectedKey = item.name;
                        }
                    }
                }
            });
        }
        const linkNav = this.forEachData(data);
        return(
            <Menu className='v-three-level-menu' selectedKeys={[selectedKey]} mode='horizontal'>
                {linkNav}
            </Menu>
        )
    }

    componentWillMount(){
        this.pushPage(this.props);
    }

    componentWillReceiveProps(nextProps){
        this.pushPage(nextProps);
    }

    pushPage(nowProps){
        let {data,routes,context} = nowProps;
        if(data && data.length){
            if(routes && routes.length == 3){
                let path = data[0].url,defaultPath = data[0].url;
                data.forEach(item => {
                    defaultPath = defaultPath || item.url;
                    if(routes[3] && (routes[3].path.indexOf(item.name) != -1)){
                        path = item.url;
                    }
                });
                if(routes[2].path.indexOf("fixtures") == -1){
                    const openPath = path || defaultPath;
                    openPath && context && context.router.push(openPath);
                }
            }
        }
    }

    forEachData(data){
        let liList = [];
        const {lang} = this.props;
        if(data && data.length){
            data.forEach(item => {
                let itemHtml = <Tooltip placement="topLeft" title={lang.enterpriseEditionFeatures}>
                    <span className="v-no-company-show">{item.label}</span>
                </Tooltip>;
                if(item.url){
                    itemHtml = <Link to={item.url}>{item.label}</Link>;
                }
                liList.push(<MenuItem key={item.name}>{itemHtml}</MenuItem>);
            });
        }
        return liList;
    }
}

export default reduxUtility.connectComponent({
    component: ThreeLevelNav,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});