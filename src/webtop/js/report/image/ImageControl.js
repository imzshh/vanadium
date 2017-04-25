/**
 * Created by benyue.liu on 2017/4/18.
 */
import React, {Component, PropTypes} from 'react';

class ImageControl extends Component {

    constructor(props){
        super(props);
        this.initImageStyle = {
            width: 200,
            height: 200
        }
    }

    render() {
        const {params,zIndex} = this.props;
        const {style,imageData = ''} = params || {};
        const {width,height} = this.initImageStyle;
        let defaultStyle = {width,height};
        if(style){
            defaultStyle = Object.assign(defaultStyle,style);
        }
        if(zIndex){
            defaultStyle = Object.assign(defaultStyle,{zIndex: zIndex});
        }
        return <div style={defaultStyle} onMouseDown={this.handleSelectCurrentImageComponent.bind(this)}>
            {
                imageData ? <img src={'data:image/jpg;base64,' + imageData} alt="No image selected" width={defaultStyle.width}
                                 height={defaultStyle.height} className="v-report-image"/> :
                    <div className="v-report-image v-report-image-text">
                        <div className="v-report-image-center">No image selected</div>
                    </div>
            }
        </div>
    }

    handleSelectCurrentImageComponent(){
        const {onSet,params} = this.props;
        const {style} = params || {};
        let initStyle = this.initImageStyle;
        if(style){
            initStyle = Object.assign({},initStyle,style);
        }
        onSet && onSet(initStyle);
    }
}

module.exports = ImageControl;